import { NextResponse } from "next/server";

import { getBackendUrl, readBackendError } from "../_lib/backend";

export async function GET() {
  try {
    const response = await fetch(getBackendUrl("health"), {
      cache: "no-store",
    });

    if (!response.ok) {
      const message = await readBackendError(response);
      return NextResponse.json(
        { status: "error", error: message },
        { status: response.status },
      );
    }

    const payload = await response.json();
    return NextResponse.json(payload);
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Health check failed.";
    return NextResponse.json({ status: "error", error: message }, { status: 500 });
  }
}
