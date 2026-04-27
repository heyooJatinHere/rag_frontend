"use client";

import { useEffect, useState } from "react";

import { ChatSidebar } from "./ChatSidebar";
import { ChatThread } from "./ChatThread";
import type {
  BackendChatSession,
  ChatSession,
  QueryResponse,
  UiError,
  UploadResponse,
  UploadStatusResponse,
} from "./types";

type ErrorPayload = {
  error?: string;
};

type HealthResponse = {
  status?: string;
  error?: string;
};

function mapBackendChat(chat: BackendChatSession): ChatSession {
  return {
    id: chat.id,
    title: chat.title,
    documentId: chat.document_id,
    status: chat.status,
    numChunks: chat.num_chunks,
    deduplicated: chat.deduplicated,
    createdAt: chat.created_on,
    updatedAt: chat.updated_at,
    messages: (chat.messages ?? []).map((message) => ({
      id: message.id,
      role: message.role,
      content: message.content,
      createdAt: message.created_on,
      sources: message.sources ?? [],
    })),
  };
}

export function RagWorkspace() {
  const [file, setFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadResult, setUploadResult] = useState<UploadResponse | null>(null);
  const [chats, setChats] = useState<ChatSession[]>([]);
  const [query, setQuery] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<UiError | null>(null);
  const [backendStatus, setBackendStatus] = useState<
    "checking" | "connected" | "disconnected"
  >("checking");
  const [backendMessage, setBackendMessage] = useState("Checking backend connection...");
  const [activeChatId, setActiveChatId] = useState<string | null>(null);

  const activeChat =
    chats.find((chat) => chat.id === activeChatId) ??
    chats.find((chat) => chat.documentId === uploadResult?.document_id) ??
    null;
  const processingChatKey = chats
    .filter((chat) => ["queued", "processing"].includes(chat.status))
    .map((chat) => `${chat.id}:${chat.status}:${chat.numChunks}`)
    .sort()
    .join("|");

  useEffect(() => {
    let isMounted = true;

    const loadChats = async () => {
      try {
        const response = await fetch("/api/chats", {
          cache: "no-store",
        });
        const payload = (await response.json()) as BackendChatSession[] & ErrorPayload;

        if (!isMounted || !response.ok || !Array.isArray(payload)) {
          return;
        }

        const nextChats = payload.map(mapBackendChat);
        setChats(nextChats);
        setActiveChatId((currentActiveChatId) => currentActiveChatId ?? nextChats[0]?.id ?? null);
        if (nextChats[0]) {
          setUploadResult({
            document_id: nextChats[0].documentId,
            status: nextChats[0].status,
            num_chunks: nextChats[0].numChunks,
            deduplicated: nextChats[0].deduplicated,
          });
        }
      } catch {
        if (!isMounted) {
          return;
        }
      }
    };

    const checkBackend = async () => {
      try {
        const response = await fetch("/api/health", {
          cache: "no-store",
        });

        const payload = (await response.json()) as HealthResponse;

        if (!isMounted) {
          return;
        }

        if (!response.ok || payload.status !== "ok") {
          setBackendStatus("disconnected");
          setBackendMessage(payload.error || "Backend is unavailable.");
          return;
        }

        setBackendStatus("connected");
        setBackendMessage("Backend connected.");
      } catch {
        if (!isMounted) {
          return;
        }

        setBackendStatus("disconnected");
        setBackendMessage("Backend is unavailable.");
      }
    };

    void loadChats();
    void checkBackend();

    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    const processingChats = chats.filter((chat) =>
      ["queued", "processing"].includes(chat.status),
    );

    if (processingChats.length === 0) {
      return;
    }

    let isCancelled = false;

    const pollStatuses = async () => {
      for (const chat of processingChats) {
        try {
          const response = await fetch(`/api/ingest/${chat.documentId}/status`, {
            cache: "no-store",
          });
          const payload = (await response.json()) as UploadStatusResponse & ErrorPayload;

          if (!response.ok || isCancelled) {
            continue;
          }

          if (typeof payload.status === "string") {
            setChats((currentChats) =>
              currentChats.map((currentChat) => {
                if (currentChat.id !== chat.id) {
                  return currentChat;
                }

                const nextNumChunks = payload.num_chunks ?? currentChat.numChunks;
                if (
                  currentChat.status === payload.status &&
                  currentChat.numChunks === nextNumChunks
                ) {
                  return currentChat;
                }

                return {
                  ...currentChat,
                  status: payload.status,
                  numChunks: nextNumChunks,
                };
              }),
            );

            setUploadResult((current) =>
              current?.document_id === chat.documentId
                ? (() => {
                    const nextNumChunks = payload.num_chunks ?? current.num_chunks;
                    if (
                      current.status === payload.status &&
                      current.num_chunks === nextNumChunks
                    ) {
                      return current;
                    }
                    return {
                      ...current,
                      status: payload.status,
                      num_chunks: nextNumChunks,
                    };
                  })()
                : current,
            );
          }

          if (["completed", "failed"].includes(payload.status)) {
            const chatResponse = await fetch(`/api/chats/${chat.id}`, {
              cache: "no-store",
            });
            const chatPayload = (await chatResponse.json()) as BackendChatSession & ErrorPayload;
            if (!chatResponse.ok || isCancelled) {
              continue;
            }
            const refreshedChat = mapBackendChat(chatPayload);
            setChats((currentChats) =>
              currentChats.map((currentChat) =>
                currentChat.id === refreshedChat.id ? refreshedChat : currentChat,
              ),
            );
          }
        } catch {
          if (isCancelled) {
            return;
          }
        }
      }
    };

    void pollStatuses();
    const intervalId = window.setInterval(() => {
      void pollStatuses();
    }, 2000);

    return () => {
      isCancelled = true;
      window.clearInterval(intervalId);
    };
  }, [processingChatKey]);

  const handleFileChange = (nextFile: File | null) => {
    setFile(nextFile);
    setError((currentError) =>
      currentError?.scope === "upload" ? null : currentError,
    );
  };

  const handleSelectChat = (chatId: string) => {
    const selectedChat = chats.find((chat) => chat.id === chatId);
    if (!selectedChat) {
      return;
    }

    setActiveChatId(chatId);
    setQuery("");
    setError((currentError) =>
      currentError?.scope === "query" ? null : currentError,
    );

    const nextUploadResult: UploadResponse = {
      document_id: selectedChat.documentId,
      status: selectedChat.status,
      num_chunks: selectedChat.numChunks,
      deduplicated: selectedChat.deduplicated,
    };
    setUploadResult(nextUploadResult);
  };

  const handleQueryChange = (value: string) => {
    setQuery(value);
    setError((currentError) =>
      currentError?.scope === "query" ? null : currentError,
    );
  };

  const handleUpload = async () => {
    if (!file) {
      setError({ scope: "upload", message: "Select a file before uploading." });
      return;
    }

    setError(null);
    setIsUploading(true);

    try {
      const formData = new FormData();
      formData.append("file", file);

      const response = await fetch("/api/ingest", {
        method: "POST",
        body: formData,
      });

      const payload = (await response.json()) as UploadResponse & ErrorPayload;

      if (!response.ok) {
        throw new Error(payload.error || "Upload failed.");
      }

      if (
        typeof payload.document_id !== "string" ||
        typeof payload.status !== "string" ||
        typeof payload.num_chunks !== "number" ||
        typeof payload.deduplicated !== "boolean"
      ) {
        throw new Error("Upload response was malformed.");
      }

      if (!payload.chat) {
        throw new Error("Upload did not return a chat session.");
      }

      const nextChat = mapBackendChat(payload.chat);

      setUploadResult(payload);
      setChats((currentChats) => {
        const withoutSameChat = currentChats.filter(
          (chat) => chat.id !== nextChat.id,
        );
        return [nextChat, ...withoutSameChat];
      });
      setActiveChatId(nextChat.id);
      setQuery("");
      setFile(null);
    } catch (uploadError) {
      const message =
        uploadError instanceof Error
          ? uploadError.message
          : "Upload failed unexpectedly.";
      setError({ scope: "upload", message });
    } finally {
      setIsUploading(false);
    }
  };

  const handleQuery = async () => {
    if (!activeChat) {
      setError({ scope: "query", message: "Upload and select a document chat first." });
      return;
    }

    if (activeChat.status !== "completed") {
      setError({
        scope: "query",
        message: "This document is still processing. Please wait for ingestion to complete.",
      });
      return;
    }

    if (!query.trim()) {
      setError({ scope: "query", message: "Enter a question before querying." });
      return;
    }

    const trimmedQuery = query.trim();
    setError(null);
    setIsLoading(true);
    setQuery("");

    try {
      const params = new URLSearchParams({
        q: trimmedQuery,
      });

      params.set("documentId", activeChat.documentId);
      params.set("chatId", activeChat.id);

      const response = await fetch(
        `/api/query?${params.toString()}`,
        {
          method: "POST",
        },
      );

      const payload = (await response.json()) as QueryResponse & ErrorPayload;

      if (!response.ok) {
        throw new Error(payload.error || "Query failed.");
      }

      if (
        typeof payload.query !== "string" ||
        typeof payload.answer !== "string" ||
        !Array.isArray(payload.sources)
      ) {
        throw new Error("Query response was malformed.");
      }

      const chatResponse = await fetch(`/api/chats/${activeChat.id}`, {
        cache: "no-store",
      });
      const chatPayload = (await chatResponse.json()) as BackendChatSession & ErrorPayload;
      if (!chatResponse.ok) {
        throw new Error(chatPayload.error || "Failed to refresh chat history.");
      }

      const refreshedChat = mapBackendChat(chatPayload);
      setChats((currentChats) =>
        currentChats
          .map((chat) => (chat.id === refreshedChat.id ? refreshedChat : chat))
          .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)),
      );
    } catch (queryError) {
      const message =
        queryError instanceof Error
          ? queryError.message
          : "Query failed unexpectedly.";
      setError({ scope: "query", message });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="grid min-h-[calc(100vh-2rem)] gap-0 overflow-hidden rounded-[1.5rem] border border-white/8 bg-[#212121] shadow-2xl shadow-black/20 lg:grid-cols-[280px_minmax(0,1fr)]">
      <ChatSidebar
        chats={chats}
        activeChatId={activeChat?.id ?? null}
        file={file}
        isUploading={isUploading}
        error={error}
        onFileChange={handleFileChange}
        onUpload={handleUpload}
        onSelectChat={handleSelectChat}
      />

      <ChatThread
        chat={activeChat}
        backendStatus={backendStatus}
        backendMessage={backendMessage}
        query={query}
        isLoading={isLoading}
        error={error}
        onQueryChange={handleQueryChange}
        onSubmit={handleQuery}
      />
    </div>
  );
}
