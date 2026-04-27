import { NextResponse } from "next/server";

import { getBackendUrl, readBackendError } from "../../../_lib/backend";

type RouteContext = {
  params: Promise<{ documentId: string }>;
};

export async function GET(_: Request, context: RouteContext) {
  try {
    const { documentId } = await context.params;
    const response = await fetch(getBackendUrl(`ingest/${documentId}/status`), {
      cache: "no-store",
    });

    if (!response.ok) {
      const message = await readBackendError(response);
      return NextResponse.json({ error: message }, { status: response.status });
    }

    const payload = await response.json();
    return NextResponse.json(payload);
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Status request failed.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
