import type { ChangeEvent } from "react";

import type { ChatSession, UiError } from "./types";

type ChatSidebarProps = {
  chats: ChatSession[];
  activeChatId: string | null;
  file: File | null;
  isUploading: boolean;
  error: UiError | null;
  onSelectChat: (chatId: string) => void;
  onFileChange: (file: File | null) => void;
  onUpload: () => void;
};

export function ChatSidebar({
  chats,
  activeChatId,
  file,
  isUploading,
  error,
  onSelectChat,
  onFileChange,
  onUpload,
}: ChatSidebarProps) {
  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    onFileChange(event.target.files?.[0] ?? null);
  };

  return (
    <aside className="flex h-full flex-col bg-[#171717] p-3 text-stone-100">
      <div className="rounded-2xl border border-white/8 bg-white/[0.03] p-3">
        <p className="text-[11px] font-medium uppercase tracking-[0.24em] text-stone-400">
          PDF Chats
        </p>
        <p className="mt-2 text-sm leading-6 text-stone-300">
          Each uploaded document becomes its own conversation.
        </p>
      </div>

      <div className="mt-3 rounded-2xl border border-white/8 bg-white/[0.03] p-3">
        <label className="block text-sm font-medium text-stone-100">
          Upload a PDF
        </label>
        <p className="mt-1 text-xs leading-5 text-stone-500">
          Start a new document thread.
        </p>
        <div className="mt-3 rounded-xl border border-dashed border-white/10 bg-black/20 px-3 py-3 text-sm text-stone-300">
          <p className="truncate">{file ? file.name : "Select a PDF document"}</p>
          <input
            className="mt-3 block w-full text-xs text-stone-300 file:mr-3 file:rounded-lg file:border-0 file:bg-white/90 file:px-3 file:py-2 file:font-medium file:text-stone-950"
            type="file"
            accept=".pdf,application/pdf"
            onChange={handleChange}
            disabled={isUploading}
          />
        </div>
        <button
          type="button"
          onClick={onUpload}
          disabled={isUploading}
          className="mt-3 inline-flex h-10 w-full items-center justify-center rounded-xl bg-white px-4 text-sm font-semibold text-stone-950 transition hover:bg-stone-200 disabled:cursor-not-allowed disabled:bg-stone-300"
        >
          {isUploading ? "Uploading..." : "Create chat from PDF"}
        </button>
        {error?.scope === "upload" ? (
          <p className="mt-3 rounded-xl border border-red-400/20 bg-red-500/10 px-3 py-3 text-xs leading-5 text-red-200">
            {error.message}
          </p>
        ) : null}
      </div>

      <div className="mt-4 min-h-0 flex-1 overflow-hidden">
        <div className="mb-3 flex items-center justify-between px-1">
          <p className="text-[11px] uppercase tracking-[0.22em] text-stone-500">
            Chats
          </p>
          <span className="text-xs text-stone-500">{chats.length}</span>
        </div>

        <div className="flex max-h-full flex-col gap-1.5 overflow-y-auto pr-1">
          {chats.length === 0 ? (
            <div className="rounded-xl border border-white/8 bg-white/[0.03] px-4 py-5 text-sm leading-6 text-stone-400">
              No document chats yet.
            </div>
          ) : (
            chats.map((chat) => {
              const isActive = chat.id === activeChatId;

              return (
                <button
                  key={chat.id}
                  type="button"
                  onClick={() => onSelectChat(chat.id)}
                  className={`rounded-xl border px-3 py-3 text-left transition ${
                    isActive
                      ? "border-white/10 bg-white/10 text-white"
                      : "border-transparent bg-transparent text-stone-300 hover:border-white/8 hover:bg-white/[0.04]"
                  }`}
                >
                  <p className="truncate text-sm font-medium">{chat.title}</p>
                  <p className="mt-1 text-xs text-stone-500">
                    {chat.messages.length} message
                    {chat.messages.length === 1 ? "" : "s"} · {chat.numChunks} chunks
                  </p>
                </button>
              );
            })
          )}
        </div>
      </div>
    </aside>
  );
}
