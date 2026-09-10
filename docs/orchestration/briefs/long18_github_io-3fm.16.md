# Worker brief — long18_github_io-3fm.16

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
- No new packages. Behaviour of the engine unchanged; existing engine tests stay green (update only their intent call sites if the type change forces it).

## Bead

`long18_github_io-3fm.16` — Intents carry payloads end to end

## Goal

1. `src/engine/core/engine/snapshot.ts`: `EngineIntent` becomes a discriminated union:
   `{ type: 'scrollBy'; delta: number } | { type: 'holdStart' } | { type: 'holdEnd' } | { type: 'next' } | { type: 'jumpTo'; stageId: string } | { type: 'setSound'; on: boolean } | { type: 'pause' } | { type: 'resume' }`.
2. Engine exposes `dispatch(intent: EngineIntent)` that calls the matching method (keep the methods). Exhaustive switch (`never` check).
3. `src/store/engine-store.ts`: `dispatch` forwards to `engine.dispatch`; delete the local switch.
4. `src/engine/input/attach-input.ts`: `send: (intent: EngineIntent) => void`; drop `AttachInputSend`. Update its tests.
5. Tests: `tests/store/engine-store.test.ts` covers every intent type through the store (scrollBy moves the snapshot after step, jumpTo starts a jump, setSound false/true sets soundOn).

## Owns

`src/engine/core/engine/**`, `src/store/**`, `src/engine/input/**`, `tests/store/**`, `tests/engine/input/**`, `tests/engine/core/engine.test.ts` (call sites only).

## Report path

`/private/tmp/claude-502/-Users-long18-Desktop-Projects-long18-github-io/467ff289-5818-487b-8e06-b68f2fbffe61/scratchpad/long18_github_io-3fm.16.txt` — only there, not under docs/.

## Known gaps

- None recorded yet.
