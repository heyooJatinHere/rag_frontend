import { NextResponse } from "next/server";

import { getBackendUrl, readBackendError } from "../_lib/backend";

export async function POST(request: Request) {
  try {
    const searchParams = request.url ? new URL(request.url).searchParams : null;
    const query = searchParams?.get("q") ?? null;
    const documentId = searchParams?.get("documentId")?.trim() || null;
    const chatId = searchParams?.get("chatId")?.trim() || null;

    if (!query?.trim()) {
      return NextResponse.json(
        { error: "A non-empty query parameter `q` is required." },
        { status: 400 },
      );
    }

    const backendUrl = new URL(getBackendUrl("query"));
    backendUrl.searchParams.set("q", query.trim());
    if (documentId) {
      backendUrl.searchParams.set("document_id", documentId);
    }
    if (chatId) {
      backendUrl.searchParams.set("chat_id", chatId);
    }

    const response = await fetch(backendUrl, {
      method: "POST",
    });

    if (!response.ok) {
      const message = await readBackendError(response);
      return NextResponse.json({ error: message }, { status: response.status });
    }

    const payload = await response.json();
    return NextResponse.json(payload);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Query request failed.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
