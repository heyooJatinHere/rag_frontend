import { RagWorkspace } from "@/components/RagWorkspace";

export default function Home() {
  return (
    <main className="min-h-screen bg-[#141414] px-3 py-3 text-stone-100 sm:px-4 sm:py-4">
      <div className="mx-auto flex w-full max-w-[1600px] flex-col gap-3">
        <section className="rounded-2xl border border-white/8 bg-[#1c1c1c] px-5 py-4">
          <p className="text-[11px] font-medium uppercase tracking-[0.3em] text-stone-500">
            RAG Chat
          </p>
          <div className="mt-2 flex flex-col gap-2 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <h1 className="text-2xl font-semibold tracking-tight text-white sm:text-3xl">
                Chat with one PDF at a time
              </h1>
              <p className="mt-1 text-sm leading-6 text-stone-400">
                A ChatGPT-style interface with document-scoped conversations and a chat switcher in the sidebar.
              </p>
            </div>
          </div>
        </section>
        <RagWorkspace />
      </div>
    </main>
  );
}
