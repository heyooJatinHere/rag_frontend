const DEFAULT_BACKEND_URL = "http://127.0.0.1:8000";

export function getBackendUrl(path: string) {
  const configuredBackendUrl =
    process.env.BACKEND_URL?.trim() || DEFAULT_BACKEND_URL;

  try {
    return new URL(path, ensureTrailingSlash(configuredBackendUrl)).toString();
  } catch {
    throw new Error(
      `BACKEND_URL is invalid. Expected an absolute URL like ${DEFAULT_BACKEND_URL}.`,
    );
  }
}

export async function readBackendError(response: Response) {
  try {
    const text = await response.text();

    if (!text) {
      return `Backend request failed with status ${response.status}.`;
    }

    try {
      const payload = JSON.parse(text) as { detail?: string; error?: string };
      if (payload.detail) {
        return payload.detail;
      }
      if (payload.error) {
        return payload.error;
      }
    } catch {
      return text;
    }
  } catch {
    return `Backend request failed with status ${response.status}.`;
  }

  return `Backend request failed with status ${response.status}.`;
}

function ensureTrailingSlash(url: string) {
  return url.endsWith("/") ? url : `${url}/`;
}
