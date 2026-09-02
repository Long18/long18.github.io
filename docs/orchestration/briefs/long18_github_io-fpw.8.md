# Worker brief — long18_github_io-fpw.8

Status: Draft

## Worker contract

- Do only the bead task named. Do not expand scope.
- Do not rethink architecture; follow `docs/foundation/architecture.md` and `CLAUDE.md`.
- Do not use thinking/reasoning mode. Execute → test → report.
- Report in exact STATUS/METRICS shape from `docs/orchestration/orchestrator-brief.md`.
- If blocked, stop and return ASK. Do not invent policy.
- Do not commit or push. Do not add packages unless the brief says so.
- Claim with `bd update <id> --claim`; close with `bd close <id>` only when acceptance passes.
- Other workers run in parallel: touch ONLY the files listed under "Owns".
## Bead

`long18_github_io-fpw.8` — Retire legacy service worker before live cutover

## Goal

Replace the whole content of `public/sw.js` (same path) with a minimal kill-switch worker:

- `install`: `self.skipWaiting()`.
- `activate`: delete every cache (`caches.keys()` → `caches.delete`), then `self.registration.unregister()`, then reload controlled window clients (`clients.matchAll({ type: 'window' })` → `client.navigate(client.url)`).
- No `fetch` handler (so nothing is served from cache).
- One-line comment: why it exists and that it can be deleted once old installs have expired.

v4 must not register any service worker. Do not edit v1.0/v2.0 pages or `public/assets/js/*` that may call `register('/sw.js')`; re-registration just runs the kill switch again.

## Test

`tests/legacy-sw.test.ts`: load `public/sw.js` source with `node:fs`, run it in a `node:vm` context with stubbed `self`, `caches`, `clients`; dispatch install/activate (collect `waitUntil` promises) and assert: skipWaiting called, all caches deleted, unregister called, no fetch listener registered.

## Owns

`public/sw.js`, `tests/legacy-sw.test.ts`, `docs/operations/deployment.md` (replace the sw.js Known gaps line with: kill switch shipped; delete `public/sw.js` after old installs expire).

## Report path

`/private/tmp/claude-502/-Users-long18-Desktop-Projects-long18-github-io/467ff289-5818-487b-8e06-b68f2fbffe61/scratchpad/long18_github_io-fpw.8.txt` (the orchestrator files it under docs/orchestration/reports/).

## Known gaps

- None recorded yet.
