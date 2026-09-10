# Worker brief — long18_github_io-3fm.10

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
- No new packages (`zod`, `zustand`, React are installed). Read the existing APIs first: `createEngine` (`src/engine/core/engine/engine.ts`), `createEngineStore` / `useSnapshot` (`src/store/`), `attachInput` (`src/engine/input/`), `Segment` (`src/engine/core/timeline/`), `createLoadingState`.
- Files ≤ 200 lines; one public component per file.

## Bead

`long18_github_io-3fm.10` — Frame loop and empty stages from content

## Goal

1. **Content:** `src/content/stages.ts` — a zod schema and the stage list from `/Users/long18/Desktop/Projects/Port/docs/features/stages/README.md` §1: `press-start` (kind gate, dark, hold), `player` (light, runs on → auto gate at the end), `shipped` (light, hold), `stack` (dark, hold), `timeline` (light, runs on), `explore` (light, no gate). Lengths in viewport heights: 100, 175, 250, 225, 250, 100. Hold duration from `/Users/long18/Desktop/Projects/Port/prototypes/shared/hud-demo.js`. Titles `{ en, vi }` from `/Users/long18/Desktop/Projects/Port/docs/features/content/narrative.md` (English title for vi if none). Export the parsed list.
2. **Empty stages:** `src/engine/stages/empty-stage.ts` — `toSegment(stage)` builds a no-op `Segment` from a content entry (hooks do nothing yet; a stage must reach its end state from `enter` + full `scrub`).
3. **Loop:** `src/engine/frame-loop.ts` (or the place `docs/foundation/project-structure.md` names) — `startFrameLoop({ step, raf, caf, doc })` calls `step(dt)` with dt in seconds clamped to 0.1, stops while `doc.visibilityState === 'hidden'`, resumes on visible without a dt jump; returns `stop()`. Inject raf/caf/doc for tests.
4. **App:** move `App` out of `src/main.tsx` into `src/app.tsx`; it keeps the clear canvas and also creates loading state (mark complete when no assets), the engine from the stage segments, the store, `attachInput(window, store.dispatch, …)`, the frame loop; all torn down on unmount. `src/main.tsx` only mounts.
5. **HUD root:** `src/hud/hud-root.tsx` — `<div className="hud" data-state=… data-gate="shown|hidden" data-tone=…>` from the snapshot via `useSnapshot` (state: loading/gate/running per Port `docs/features/hud/README.md` §2). No children yet; HUD controls are later beads. Rendered by `App` over the canvas. No user-facing text.

## Tests

`tests/content/stages.test.ts` (schema, unique ids, titles non-empty), `tests/engine/stages/empty-stage.test.ts`, `tests/engine/frame-loop.test.ts` (fake raf; hidden stops; dt clamp), `tests/hud/hud-root.test.tsx` via `react-dom/server` `renderToString` (data attributes follow the snapshot).

## Owns

`src/content/**`, `src/engine/stages/**`, `src/engine/frame-loop.ts`, `src/app.tsx`, `src/main.tsx`, `src/hud/hud-root.tsx`, the tests above, `docs/features/engine/README.md` and `docs/features/hud/README.md` (status + Known gaps).

## Report path

`/private/tmp/claude-502/-Users-long18-Desktop-Projects-long18-github-io/467ff289-5818-487b-8e06-b68f2fbffe61/scratchpad/long18_github_io-3fm.10.txt` — only there, not under docs/.

## Known gaps

- None recorded yet.
