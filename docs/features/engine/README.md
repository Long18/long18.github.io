# Engine

Status: In progress (core loop wired in the shell app)

Virtual scroll, timeline, segments, gates, quality, loading state, and the store snapshot. Pure core with no Three.js or React imports.

## Built

| Module | Path |
|---|---|
| Scroll | `src/engine/core/scroll/scroll.ts` |
| Timeline | `src/engine/core/timeline/timeline.ts` |
| Gates | `src/engine/core/gates/` |
| Covers / hand-over | `src/engine/core/covers/` |
| Quality stepper | `src/engine/core/quality/quality-stepper.ts` |
| Loading state | `src/engine/core/loading/loading-state.ts` |
| Engine facade | `src/engine/core/engine/engine.ts`, `snapshot.ts`, `jump.ts` |
| Frame loop | `src/engine/frame-loop.ts` |
| Empty stage segments | `src/engine/stages/empty-stage.ts` |
| Stage content | `src/content/stages.ts` |

`createEngine` publishes `EngineSnapshot` (Port engine feature §2) and accepts scroll, hold, jump, sound, and pause intents. `EngineIntent` is exported for the input and store beads.

`src/app.tsx` creates the engine from content segments, attaches input, and drives `engine.step` through `startFrameLoop` (dt clamped to 0.1 s, paused while the document is hidden).

## Known gaps

- Stage hooks are no-ops; renders and hand-over visuals are not built.
- Hold resume-within-0.5 s is the gate ring UI rule, not the hold timeline in `gates/hold.ts`.
- Drawn-gesture gate, concurrent segment teardown during hand-over, and hold/cover audio are still open in Port spec §2 / §6.
