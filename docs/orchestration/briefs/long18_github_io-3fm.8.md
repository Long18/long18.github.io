# Worker brief — long18_github_io-3fm.8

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
- One other worker edits `src/engine/input/` at the same time; ignore it.
- Package allowed for this bead: `zustand` (runtime dependency, Port toolchain). Nothing else.

## Bead

`long18_github_io-3fm.8` — Snapshot store with Zustand

## Goal

- `pnpm add zustand`.
- `src/store/engine-store.ts`: `createEngineStore(engine)` using `zustand/vanilla` `createStore`: state `{ snapshot }` kept in sync via `engine.subscribe`; `dispatch(intent)` forwards an `EngineIntent` to the engine; `destroy()` unsubscribes. Import types from `src/engine/core/engine/engine.ts`; the store never imports three or the renderer.
- `src/store/use-snapshot.ts`: React hook `useSnapshot(store, selector)` via `zustand`'s `useStore`.
- `tests/store/engine-store.test.ts` with a real `createEngine` and spy segments: snapshot updates after `step`, `dispatch` reaches the engine, `destroy` stops updates.

## Owns

`package.json` (dependency only), `pnpm-lock.yaml`, `src/store/**`, `tests/store/**`, `docs/foundation/toolchain.md` (Known gaps: zustand installed).

## Report path

`/private/tmp/claude-502/-Users-long18-Desktop-Projects-long18-github-io/467ff289-5818-487b-8e06-b68f2fbffe61/scratchpad/long18_github_io-3fm.8.txt` — only there, not under docs/.

## Known gaps

- None recorded yet.
