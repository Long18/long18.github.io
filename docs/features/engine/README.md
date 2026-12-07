# Engine

Status: Draft (opening loader and gate run before stage 1; stage art is geometric)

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
| Input (wheel / touch / keys) | `src/engine/input/attach-input.ts`, `scroll-input-constants.ts` — Port rates: `VH_PER_WHEEL` 0.048, `VH_PER_TOUCH_PX` 0.11, `VH_PER_KEY` (arrows ±8, page ±35), wheel clamp ±500 px. `BootApp` mounts `attachInput` on `window` and sends `scrollBy`. |
| Frame loop | `src/engine/frame-loop.ts` |
| Empty stage segments | `src/engine/stages/empty-stage.ts` |
| Stage content | `src/content/stages.ts` |

`createEngine` publishes `EngineSnapshot` (Port engine feature §2) and accepts scroll, hold, jump, sound, and pause intents. `EngineIntent` is exported for the input and store beads.

`src/app.tsx` creates the engine from content segments, attaches input, and drives `engine.step` through `startFrameLoop` (dt clamped to 0.1 s, paused while the document is hidden).

## Idle hint and hold hooks

`createIdleHintCue` in `idle-hint-cue.ts` drives snapshot `hint`: hidden while scroll position moves, then after `firstSettleSec` (1.5 s) before the first scroll or `settleSec` (3 s) after. Loading and jumping phases pin loading; an active hand-over or a visible hold gate clears the hint. Segment optional `hold`, `holdCancel`, and `holdLook` run from the hold timeline in `stage-advance.ts`; `stage-segment.ts` forwards them from `StageView`.

## Scroll velocity and held input

`Experience` keeps a smoothed scroll speed (`stepVelocity` in `src/engine/core/scroll-velocity.ts`, 0.1 per 60 Hz frame as in why.zero) and publishes it as `scrollVelocity` (vh per second, signed). `createHandoverDriver` (`src/app/handover-step.ts`) writes `velocityVar(...)`, a value from -1 to 1, as `--scroll-velocity` on `:root`; `.beat` skews by it in `content-layer.css`. Nothing is written under reduced motion. While a stage hold is pressed (`stageHolding`), `scrollBy` is ignored, so a held gate cannot be scrolled away from, as in why.zero's `setHeld`.

- Do not let `scrollBy` move the target while a stage hold is pressed: the visitor could scroll back out of the stage mid-hold and the hold ring kept filling.
- Do not keep `stageHolding` across a stage change: the hold control unmounts with its stage, its `holdEnd` never arrives, and the wheel stayed ignored at the start of the next stage. `runExperienceRunningStep` returns `stageHoldingReset` when the stage index changes.

## Opening gate stroke

`createCircleStroke` in `gates/circle-stroke.ts` accepts a drawn circle (Port `loader.md` §3.2). Intents `strokeSample` / `strokeEnd` apply on the `press-start` segment only; the snapshot exposes `gate.strokeProgress`, `strokeNearComplete`, and related fields for the HUD ring. Hold on Space/Enter is unchanged.

- Do not apply the 95% / 90% end-of-stage visibility to the opening gate: it is a segment with nothing to scroll, so its hold and ring never appeared while the hint said "Hold". Use `segmentGateVisible` from `src/engine/core/gates/gate-visible.ts`.
- Do not clear `strokeChime` inside `publish()`: accepted strokes finish the same pointer event as `beginAdvance`, so the once-per-frame audio read after `step` never sees `strokeAccepted` true.
- Do not hardcode `createQualityStepper({ initial: 'high' })` in `createEngine`: the renderer host already starts at `resolveInitialQuality`; a mismatched core tier forces an extra `setTier` on the first frame.
- Do not skip hold segment hooks when `hold.completed` without delivering `p = 1` once: stage tweens never reach their end pose otherwise.
- Do not leave `gateHolding` set across hand-over when the key never released: the next gate snapshot keeps `holding` true until intent clears it.
- Do not divide wheel or touch deltas by viewport height before `scrollBy`: Port moves target in viewport-height units with fixed multipliers; dividing by `innerHeight` makes scrolling feel stuck on tall viewports.
- Do not clamp a `hold` or `auto` stage's scroll to its end without opening the clamp when its gate completes: the running `Experience` stayed stuck at the end of Shipped, Stack and Timeline. `Scroll.release` lets the target reach the next stage start once the stage hold completes, or an auto stage passes `AUTO_ADVANCE_AT`.

## Rules

- Do not create objects (`new X(`, `.clone()`) inside `update`, `scrub`, `tick` or `useFrame`: each frame allocates and the garbage collector stutters the scroll. Keep a scratch object made once outside the loop. The edit hook (`.claude/hooks/post-edit.mjs`) warns on this.

## Known gaps

- Hold look visuals in render are not built; core only forwards hooks.
- Hold resume-within-0.5 s is the gate ring UI rule, not the hold timeline in `gates/hold.ts`.
- Concurrent segment teardown during hand-over is still open in Port spec §2.
- `createTimeline` and `createQualityStepper` are wired only into `createEngine` (`src/engine/core/engine/`); the running `Experience` keeps the fixed tier it was given and has no frame-time stepping. Neither module has a unit test; the core tests are `tests/engine/core/scroll.test.ts`, `hold-timing.test.ts` and `loading-progress.test.ts`.
