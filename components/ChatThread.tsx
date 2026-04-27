import type { ChatMessage, ChatSession, UiError } from "./types";

type ChatThreadProps = {
  chat: ChatSession | null;
  backendStatus: "checking" | "connected" | "disconnected";
  backendMessage: string;
  query: string;
  isLoading: boolean;
  error: UiError | null;
  onQueryChange: (value: string) => void;
  onSubmit: () => void;
};

function formatTime(timestamp: string) {
  return new Date(timestamp).toLocaleTimeString([], {
    hour: "numeric",
    minute: "2-digit",
  });
}

export function ChatThread({
  chat,
  backendStatus,
  backendMessage,
  query,
  isLoading,
  error,
  onQueryChange,
  onSubmit,
}: ChatThreadProps) {
  if (!chat) {
    return (
      <section className="flex min-h-[calc(100vh-2rem)] flex-col bg-[#212121]">
        <div className="mx-auto flex w-full max-w-3xl flex-1 items-center px-6 py-16">
          <div className="w-full text-center text-stone-400">
            <p className="text-xs uppercase tracking-[0.24em] text-stone-500">
              Ready
            </p>
            <h2 className="mt-3 text-3xl font-semibold text-white">
            Upload a document to start chatting
            </h2>
            <p className="mx-auto mt-3 max-w-xl text-sm leading-7">
              Create a PDF thread from the sidebar, then ask questions in a
              ChatGPT-style conversation scoped to that document.
            </p>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="flex min-h-[calc(100vh-2rem)] flex-col bg-[#212121] text-stone-100">
      <header className="border-b border-white/8 px-6 py-4">
        <div className="mx-auto flex w-full max-w-4xl flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
          <div>
            <p className="text-[11px] uppercase tracking-[0.24em] text-stone-500">
              Active Chat
            </p>
            <h2 className="mt-2 text-xl font-semibold text-white">
              {chat.title}
            </h2>
            <p className="mt-1 text-sm leading-6 text-stone-400">
              Ask questions about this uploaded document only.
            </p>
          </div>

          <div
            className={`rounded-xl border px-4 py-3 text-sm ${
              backendStatus === "connected"
                ? "border-emerald-400/20 bg-emerald-500/10 text-emerald-200"
                : backendStatus === "disconnected"
                  ? "border-red-400/20 bg-red-500/10 text-red-200"
                  : "border-white/10 bg-white/[0.04] text-stone-300"
            }`}
          >
            <p className="font-medium">Backend status</p>
            <p className="mt-1">{backendMessage}</p>
            <p className="mt-2 text-xs opacity-70">Document: {chat.documentId}</p>
          </div>
        </div>
      </header>

      <div className="flex-1 overflow-y-auto px-4 py-8">
        <div className="mx-auto flex w-full max-w-3xl flex-col gap-8">
        {chat.messages.length === 0 ? (
          <div className="rounded-2xl border border-white/8 bg-white/[0.03] px-6 py-10 text-center text-sm leading-7 text-stone-400">
            No messages yet. Try asking what the PDF is about, what topic it
            covers, or a more specific factual question.
          </div>
        ) : (
          chat.messages.map((message) => (
            <MessageBubble key={message.id} message={message} />
          ))
        )}

        {isLoading ? (
          <div className="rounded-2xl border border-white/8 bg-white/[0.03] px-5 py-4 text-sm text-stone-300">
            <div className="flex items-center gap-3">
              <span className="h-4 w-4 animate-spin rounded-full border-2 border-stone-500 border-t-stone-100" />
              Thinking about your document...
            </div>
          </div>
        ) : null}
        </div>
      </div>

      <div className="sticky bottom-0 border-t border-white/8 bg-gradient-to-t from-[#212121] via-[#212121] to-transparent px-4 pb-5 pt-4">
        <div className="mx-auto w-full max-w-3xl">
        {error?.scope === "query" ? (
          <p className="mb-4 rounded-xl border border-red-400/20 bg-red-500/10 px-4 py-3 text-sm text-red-200">
            {error.message}
          </p>
        ) : null}

        <div className="rounded-[1.75rem] border border-white/10 bg-[#303030] p-3 shadow-2xl shadow-black/20">
          <textarea
            value={query}
            onChange={(event) => onQueryChange(event.target.value)}
            disabled={isLoading}
            rows={3}
            placeholder="Ask this document anything..."
            className="w-full resize-none border-0 bg-transparent px-2 py-2 text-sm leading-6 text-white outline-none placeholder:text-stone-500"
          />
          <div className="flex items-center justify-between gap-3">
            <p className="text-xs text-stone-500">
              Scoped to this uploaded PDF chat.
            </p>
            <button
              type="button"
              onClick={onSubmit}
              disabled={isLoading}
              className="inline-flex h-10 items-center justify-center rounded-xl bg-white px-4 text-sm font-semibold text-stone-950 transition hover:bg-stone-200 disabled:cursor-not-allowed disabled:bg-stone-400"
            >
              {isLoading ? "Sending..." : "Send"}
            </button>
          </div>
        </div>
        </div>
      </div>
    </section>
  );
}

function MessageBubble({ message }: { message: ChatMessage }) {
  const isUser = message.role === "user";

  return (
    <div className={`flex ${isUser ? "justify-end" : "justify-start"}`}>
      <article
        className={`max-w-[85%] px-1 py-1 ${
          isUser
            ? "rounded-[1.6rem] bg-[#2f2f2f] text-white"
            : "text-stone-100"
        }`}
      >
        <div className="flex items-center justify-between gap-6 px-4 pt-3">
          <p
            className={`text-[11px] uppercase tracking-[0.18em] ${
              isUser ? "text-stone-400" : "text-stone-500"
            }`}
          >
            {isUser ? "You" : "Assistant"}
          </p>
          <p
            className={`text-[11px] ${
              isUser ? "text-stone-500" : "text-stone-600"
            }`}
          >
            {formatTime(message.createdAt)}
          </p>
        </div>

        <p className="mt-3 whitespace-pre-wrap px-4 pb-3 text-[15px] leading-7">
          {message.content}
        </p>

        {!isUser && message.sources && message.sources.length > 0 ? (
          <div className="mt-2 flex flex-col gap-3 border-t border-white/8 px-4 pb-4 pt-4">
            <p className="text-[11px] uppercase tracking-[0.16em] text-stone-500">
              Sources
            </p>
            {message.sources.map((source) => (
              <div
                key={source.id}
                className="rounded-xl border border-white/8 bg-white/[0.03] px-4 py-3"
              >
                <p className="text-xs text-stone-500">
                  Rank {source.rank ?? "?"} · Chunk {source.chunk_index}
                </p>
                <p className="mt-2 text-sm leading-6 text-stone-300">
                  {source.text}
                </p>
              </div>
            ))}
          </div>
        ) : null}
      </article>
    </div>
  );
}
