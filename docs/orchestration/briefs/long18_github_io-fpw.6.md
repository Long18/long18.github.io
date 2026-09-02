# Worker brief — long18_github_io-fpw.6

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

`long18_github_io-fpw.6` — Asset loader stub and loader counter in core

## Goal

- `src/engine/core/loading/loading-state.ts`: pure TS counter: `register(id)`, `progress(id, 0..1)`, `done(id)`, `fail(id)`, `snapshot()` → `{ total, done, failed, percent }`. Idempotent per id; percent clamped 0–100.
- `src/engine/assets/loader.ts`: stub `loadAsset(url, loading)` using fetch with AbortSignal, reports into loading state. No three.
- Unit tests in `tests/engine/core/loading-state.test.ts` (Node).

## Owns

`src/engine/core/loading/**`, `src/engine/assets/loader.ts`, `tests/engine/core/loading-state.test.ts`.

## Out of scope

main.tsx wiring, quality (fpw.3), package.json, docs/README.md.

## Report path

`/private/tmp/claude-502/-Users-long18-Desktop-Projects-long18-github-io/467ff289-5818-487b-8e06-b68f2fbffe61/scratchpad/long18_github_io-fpw.6.txt` (the orchestrator files it under docs/orchestration/reports/)

## Known gaps

- None recorded yet.
