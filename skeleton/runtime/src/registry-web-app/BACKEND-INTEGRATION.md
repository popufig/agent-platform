# Registry Web app integration contract

This directory is an isolated React 19 / Vite 8 application using
`@assistant-ui/react` 0.15.17 and `useExternalStoreRuntime`. It is a developer
preview transport, not evidence that O12 or final-v12 product authority is
complete.

## Deterministic generated assets

Run `npm run build` in this directory. Vite replaces exactly this generated
directory:

```text
skeleton/runtime/dist/registry-web/
  index.html
  app.js
  app.css
```

The output has no hash-named files, source maps, inline script, or inline
style. The Node server can therefore load these three files at startup and
serve `/`, `/app.js`, and `/app.css` under its existing `script-src 'self'`
and `style-src 'self'` CSP. Generated output must not be edited by hand.

## Browser authentication and selectors

The app consumes the exact 43-character boot token from `#token=...`, stores
it in same-origin `sessionStorage`, and immediately removes the fragment. All
API requests use `Authorization: Bearer ...`; the SSE connection uses `fetch`
rather than `EventSource` so it can send the header. Agent, Conversation, and
Session ids are selectors only. The backend must independently authorize the
exact tuple on every operation.

Conversation and Session fields remain editable inputs with datalist suggestions.
The latest 64 scopes returned by this page's scenario creation are transient
suggestions only; they do not discover every existing Conversation or survive a
reload. The current complete selection is written to the existing URL query
selectors, so a newly created scope can be reopened on reload. Operators can
also paste exact IDs. Changing Agent clears Conversation and Session; changing
Conversation clears Session. Both changes clear pagination and fence late
Session-list responses. No browser cache or URL grants authority or replaces
the backend's per-operation checks.

## Required same-origin API

All JSON responses use `{ "ok": true, "data": ... }` or
`{ "ok": false, "error": { "code": string, "message": string } }`.
The server and browser share an 8 MiB decoded JSON wire limit derived from the
1 MiB Transcript text cap, at most 8,192 retained messages, exact preview ids,
and worst-case six-byte JSON escaping. The browser validates canonical
`Content-Length`, then counts streamed bytes before decoding.

- `GET /api/agents?pageSize=100&cursor=...`
- `POST /api/scenarios` with exact `{ "displayName", "sessionTitle" }`. The
  success data is exactly `{ "agentId", "conversationId", "sessionId" }`; all
  individual commit receipts remain server-private. The app selects that exact
  conversational scope. This endpoint performs 16 ordered durable commits;
  failure is not an atomic rollback and the browser does not retry it
  automatically.
- `GET /api/sessions?conversationId=...&agentId=...&pageSize=100&cursor=...`
- `POST /api/sessions/:sessionId/message-intents` with exact body
  `{ "conversationId", "agentId", "text" }`. `text` is exact NUL-free
  Unicode-scalar text containing 1..8,192 UTF-8 bytes; whitespace-only text is
  valid and is sent without trimming. Data is
  `{ "deliveryHandle", "expiresAtMs" }`.
- `POST /api/sessions/:sessionId/messages` with exact body
  `{ "conversationId", "agentId", "deliveryHandle" }`; data is
  `{ "turnId", "accepted": true }`.
- `GET /api/sessions/:sessionId/transcript?conversationId=...&agentId=...`;
  data is `{ sessionId, agentId, conversationId, messages, activeTurn }`.
  Each message is exact
  `{ id, turnId, role: "user" | "assistant", text, createdAtMs: string,
  durable: true }`, where `id` is `pmm_` plus 22 base64url characters and
  `turnId` is `pmt_` plus 22 base64url characters; an active Turn is exact
  `{ turnId, userMessageId, state: "RUNNING" }`.
- `GET /api/sessions/:sessionId/events?conversationId=...&agentId=...` with
  `Accept: text/event-stream`. The first event is `ready`. Later closed event
  names and JSON data are `turn_started`, `assistant_delta`, `turn_committed`,
  `turn_failed`, and `turn_aborted` as declared in `src/contracts.ts`. Every
  SSE `data` JSON value is first wrapped as exact
  `{ "authority": "PROVISIONAL", "payload": <event payload or null> }`.
  Turn ids are exact `pmt_…`; committed message ids are exact `pmm_…`; the
  provisional delta message id is exactly `provisional:<turnId>`.
- `POST /api/sessions/:sessionId/abort` with exact body
  `{ "conversationId", "agentId", "turnId" }`; data is
  `{ "turnId", "cancellation": "REQUESTED" }`.

There is no SSE replay cursor. Every initial connection and reconnect waits
for `ready`, fetches the committed Transcript while the stream is already
open, then consumes buffered live events. Provisional deltas never become
committed based on an SSE terminal event; `turn_committed` triggers a fresh
Transcript read. Abort remains RUNNING until the terminal event arrives.

The ExternalStore adapter intentionally supplies no `setMessages`, `onEdit`,
`onReload`, branch callback, attachments, or client-side tool invocation.

## Isolated Vite development over Tailscale

The preferred integrated path is the Node server serving the production
assets. For isolated frontend development, run the backend on one exact
Tailscale IPv4/port, then run:

```sh
WEB_BIND_IP=100.x.y.z \
REGISTRY_WEB_BACKEND_ORIGIN=http://100.x.y.z:BACKEND_PORT \
npm run dev
```

Open `http://100.x.y.z:5173/#token=...` from an ACL-authorized Tailnet peer.
The Vite proxy rewrites Host and mutation Origin to the exact backend origin;
the boot bearer token and Tailnet ACL remain required. Do not use `0.0.0.0`
as a substitute for an exact Tailscale bind.
