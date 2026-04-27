import { NextResponse } from "next/server";

import { getBackendUrl, readBackendError } from "../_lib/backend";

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const fileValue = formData.get("file");

    if (!fileValue || typeof fileValue === "string") {
      return NextResponse.json(
        { error: "A file is required for ingestion." },
        { status: 400 },
      );
    }

    const file = fileValue as Blob & { name?: string; size: number };

    if (file.size === 0) {
      return NextResponse.json(
        { error: "The selected file is empty." },
        { status: 400 },
      );
    }

    const backendFormData = new FormData();
    backendFormData.append("file", file, file.name || "uploaded-file.pdf");

    const response = await fetch(getBackendUrl("ingest"), {
      method: "POST",
      body: backendFormData,
    });

    if (!response.ok) {
      const message = await readBackendError(response);
      return NextResponse.json({ error: message }, { status: response.status });
    }

    const payload = await response.json();
    return NextResponse.json(payload);
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Ingestion request failed.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
