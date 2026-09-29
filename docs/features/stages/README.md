# Stages

Status: In progress

Opening gate and stages Player, Shipped, Stack, Timeline, Explore. Each stage is one timeline segment with scene hooks, beat windows, tiered configuration and explicit teardown.

## 1. Stage view contract

`StageView<Ctx>` in `src/engine/stages/stage-view.ts`:

| Hook | Role |
|---|---|
| `build(ctx, signal)` | Prebuild everything the stage needs; may be async; abort when `signal` aborts |
| `enter()` | Called when the segment becomes active |
| `scrub(t)` | Local progress 0–1 on every eased scroll frame |
| `update(dt, speed)` | Per-frame tick; `speed` is smoothed scroll speed |
| `teardown()` | Release everything the stage created |
| `hold(p)` (optional) | Hold timeline progress while the gate is held |
| `holdCancel()` (optional) | Hold released before completion |
| `holdLook(p)` (optional) | Visual look driven by hold progress |
| `pointer(x, y)` (optional) | Normalised pointer for gate subjects |
| `mountFront(front)` (optional) | Meshes drawn after the frost pass |
| `look` (optional) | `number` hold amount or `GradeLook` for the grade pass |

Rule: **enter plus a full scrub must leave the stage in its end state** (same rule as jump replay in the engine).

Segments are built with `toStageSegment(stage, view?)` in `src/engine/stages/stage-segment.ts`; `toSegment` in `empty-stage.ts` is a no-view wrapper for the content catalog.

## 2. Beat windows

Pure helpers in `src/engine/stages/beat-window.ts`:

- `beatWindow(t, a, b)` — `clamp((t − a) / (b − a), 0, 1)` for a beat’s local range
- `beatActive(t, a, b)` — whether local progress `t` lies in `[a, b]`

Each part of a scene reads its own window from the stage’s beats table; windows may overlap. Text and cards use triggered windows (not continuous scrub) per Port F50.

## 3. Configuration and quality

`resolveStageConfig(base, low, tier)` in `src/engine/stages/stage-config.ts` returns `base` on `medium` and `high`, and deep-merges the `low` plain object into `base` on the `low` tier. One typed config object per stage; no tuning literals scattered in stage code.

## 4. Disposal

`createDisposalTracker()` in `src/engine/stages/disposal-tracker.ts` tracks `{ dispose(): void }` objects, DOM listeners, timers and an `AbortSignal`. `release()` disposes once, clears listeners and timers, aborts the signal, and is safe to call twice.

**Do not create in `update`:** allocate in `build` (or synchronous setup from `build`), track disposables, and release in `teardown` via the tracker.

## 5. Stage text panels

DOM headline, subtitle and cards over the canvas (`src/panels/**`). They read `EngineSnapshot` for `stageId`, `localProgress` and `sceneTone`, and copy from `stageCopy(snapshot, locale, stageId)` via `loadSnapshot`.

| Piece | Path |
|---|---|
| Beat table (Port §4 windows and anchors) | `stage-text-beats.ts` |
| Trigger hysteresis | `triggered-visibility.ts`, `use-triggered.ts` |
| Layout + stage bodies | `stage-panels.tsx`, `stage-panel-slots.tsx`, `stage-headline.tsx`, `stage-card.tsx` |
| Mount | `App` renders `StagePanels` beside `HudRoot`; locale follows `initialLocale` and `document.documentElement.lang` |

Text uses triggered windows (not scrubbed): CSS arrival uses `--duration-arrive` and exit `--duration-slow`; reduced motion shows instantly. Layer `z-content` sits above the scene and below overlays; anchors clear the HUD top row, hint, loader and dock.

## 6. Source folders

| Area | Path |
|---|---|
| View contract | `src/engine/stages/stage-view.ts` |
| Segment wiring | `src/engine/stages/stage-segment.ts` |
| Beat windows | `src/engine/stages/beat-window.ts` |
| Config merge | `src/engine/stages/stage-config.ts` |
| Disposal | `src/engine/stages/disposal-tracker.ts` |
| Content-backed empty segments | `src/engine/stages/empty-stage.ts` |
| Stage text panels | `src/panels/**` |

## Known gaps

- Stages load Port's CC0 models and the owner's generated art (D24) through `ctx.assets`, with primitive subjects as the fallback; the prototype's custom materials (glass shader, knitted sleeve, finger curl, knight animations) are not rebuilt yet.
- Framing still needs a pass: Stage 0 shows a dark frame with the hand out of view; Stage 2's panes reach the hint.
- Frame rate is unmeasured: the in-app browser throttles to 2–6 fps when the window is not in view, even on a static plain page. Measure on a real mid-range phone (M4 done-when).
- Lighting is a placeholder hemisphere and key light (`src/engine/render/placeholder-lights.ts`), not matcaps and baked light.
- Do not spread a list that may be empty into `Object3D.add(...)`: with no arguments three logs an error for every build (Stack with no featured skills did this).
- Do not use stale hover from the prior frame on `pointerdown` without a move: the tap pokes the wrong subject.
- Do not omit `touch-action: none` and `pointercancel` on the scene canvas: the browser keeps a ghost drag after a cancelled gesture.
- Do not set drag base yaw from `rotation.y` on each re-grab: leftover offset stacks and the subject yaws further from rest every time.
- Do not clear `bindView` without restoring hover lift and rest yaw first: lifted meshes and spin linger on the wrong stage.
- Do not raycast twice in `frame` or spread pickables every pick: redundant hits and per-frame allocations hitch scroll.
