import { NextResponse } from "next/server";

import { getBackendUrl, readBackendError } from "../../_lib/backend";

type Params = {
  params: Promise<{ chatId: string }>;
};

export async function GET(_: Request, { params }: Params) {
  try {
    const { chatId } = await params;
    const response = await fetch(getBackendUrl(`chats/${chatId}`), {
      cache: "no-store",
    });

    if (!response.ok) {
      const message = await readBackendError(response);
      return NextResponse.json({ error: message }, { status: response.status });
    }

    const payload = await response.json();
    return NextResponse.json(payload);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Chat request failed.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
