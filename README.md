# RAG Frontend

Minimal Next.js App Router frontend for the local RAG backend.

## Setup

Create an environment file and point the proxy routes at FastAPI:

```bash
cp .env.example .env.local
```

Set `BACKEND_URL` to your backend origin, for example:

```bash
BACKEND_URL=http://127.0.0.1:8000
```

## Run

```bash
npm run dev
```

The browser talks only to the Next app:

- `POST /api/ingest` proxies multipart uploads to FastAPI `/ingest`
- `POST /api/query?q=...` proxies queries to FastAPI `/query`

If Turbopack is unstable in your environment, the included `npm run dev`
script uses webpack-backed Next dev mode for reliability.

## UI Scope

This v1 includes:

- document upload with status feedback
- query submission with loading and error handling
- answer rendering with retrieved source chunks
