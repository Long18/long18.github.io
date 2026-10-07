# Stages

Status: Draft (desktop subjects render, including the explore map filling the frame; phone pass of LV 02–05 still open)

`SceneCanvas` mounts `mountPortScene`. A viewport under 768px boots the low tier. Stage 5 opens on the map (`data-view="city"`) and the List control opens the project tiles. The explore map fills the frame (the composer target is not multisampled; a multisampled bloom resolve kept only a band). `long18_github_io-kd8.9` stays open.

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
| Player (stage 1) view | `src/engine/stages/player/**` |

### Player (stage 1)

Painted layers use `buildBackdropModelSubject` (`backdrop-model-subject.ts`): each frame the backdrop group follows the active camera (Port `portVfx.backdropStack`), and `backdropLayerPlaneSize` sizes sky with `anchor: 'cover'` and hill strips with `anchor: 'bottom'`. Clay hands use `buildHandsModelSubject` with the `player` curl preset, middle-knuckle pivot, and a six× wrist-to-tip knit sleeve; meet and tip distances come from `layoutFrame` (`player-view-pose.ts`), with group scale `handLenShare × unit / wristTip` via `player-hand-placement.ts`, matching Port `player.js`. Like Port `view(cam)`, player sets `frameSubject: false` on its camera so the painted backdrop and hands use the full canvas (no DOM subject-slot crop). `ensureFullCanvas` (`src/engine/camera/ensure-full-canvas.ts`) drops leftover gate `setViewOffset` before backdrop `viewRectAt`; `player-view` exposes `syncCamera` so pose runs again after `tickDirectorCamera` (timeline scrub still runs before the director).

### Shipped (stage 2)

Glass panes use `layoutPaneMesh` in `shipped-motion.ts` with the same screen-share maths as Port `game.js` (16 panes, 7 front / 9 back, `zCamera` 8). The backdrop uses `poseShippedBackdropPlane` in `shipped-backdrop-layout.ts` (Port `backdropStack` cover at depth 14, camera-attached); textured builds load `s2-backdrop` through `buildShippedBackdropArtSubject`. Shipped sets `frameSubject: false` on its camera so the stage view fills the canvas like Port `game.js` `view(cam)` (no subject-slot view offset).

### Stack (stage 3)

Workshop and coins sit in one `content` group (`stack-view.ts`) shifted with Port `stack.js` `0.32 ×` wide (`stackContentShiftX` in `stack-view-scrub.ts`) inside the director’s right-slot `setViewOffset` framing. `subject()` returns only the fitted workshop assembly (Port `fit()`, camera `subjectRadius: 1`); coins stay in the content group. The reader re-measures the slot until `data-stage` matches after a stage jump (`subject-frame-read.ts`, `scene-director-camera.ts`). `frameSubject: true`; Port `tunnel: true` only disables procedural rings. Do not set `renderOrder` on that group: the graded pass chain drops sorted opaque draws. The `s3-tunnel` painting uses Port `backdropStack` rules (`stack-tunnel-backdrop-layout.ts`): camera-attached cover plane at depth 14 behind the framed subject distance, `depthWrite: false`, `renderOrder` well behind the subject (not a fixed world `z = -8` quad). KayKit forge loads via `buildWorkshopModelSubject` with Port `tile` slab + `fit` (`fit-assembly.ts`) then `workshop.scale`, keeping GLTF materials (no clay override); the primitive fallback uses fitted clay meshes. Do not return an internal array from `pickables()`: callers that `push` into it corrupt the stage (stack coin ring treated the workshop as a coin → NaN scale every frame). Tunnel code sheets raster Port mini-snippets into a `DataTexture` (`stack-sheet-texture.ts`); coin faces draw paper and an accent ring (`coin-face-texture.ts`). `build()` ends with an initial scrub so wide shift and sheet poses match `enter()` + `scrub(0)`.

### Timeline (stage 4)

Town map opacity follows Port `path.js`: time-based `intro` only, not scroll `mapFadeIn` (do not gate map opacity on `localProgress` at segment start or the map stays invisible at fidelity jump). The textured map uses `SRGBColorSpace`, `toneMapped: false`, and invisible pick quads (`opacity: 0`) instead of palette landmark chips. Cloud far-fade uses `smoothstep(0, 52, 62 − depth)` to match Port. Years render on `passChain.frontScene` via `mountTimelineYearsFront`; labels come from `timelineExperienceYears`.

### Explore (stage 5)

The town map loads `town-map` with `SRGBColorSpace` and `toneMapped: false` on the base material (`buildTownMapSubject`). Markers and plaza parent to the map `content` group so entry framing scales them with the artwork; `mapPointFromUv` matches Port `map.js` `at(u,v)`. Markers use `MeshBasicMaterial` halos and Port screen size `(2 × zoomHalf) / viewport height` with `haloScreenPx` 30 while `content` carries scroll and handoff framing. Fidelity capture scrolls Stage 5 to full local progress before the shot.

## Known gaps

- Stage views mount the geometric subjects. The painted-plate builders (player backdrop model, shipped backdrop and pane art, stack tunnel painting) are not called. Licensed models (hand, knight, hexagon) and the explore town map still load.
- Stage 0 (press-start) loads `godot-xr-hand.glb` through `buildHandModelSubject` with meshopt decode in `src/engine/assets/model-loader.ts`, the shared `gate` curl preset (straight index, curled middle–little, thumb over middle), a four× wrist-to-tip knit sleeve, measured wrist-to-tip length, and Port-style fingertip pivot; viewport scale uses `subjectFrameDistance` and falls back to the primitive subject only when the model load or rig fails (dev builds log one `console.warn` with the URL). While loading, the hand stays under the stage root in the main scene, so the frost growing from the centre covers it; `mountFront` only records the front scene, and `update` moves the hand there once the gate arms (`armPressStartDemo`). At the gate the fingertip draws the demo ring until the pointer moves, then follows the pointer. `mountPortScene` binds the pointer (on the window, measured against the canvas) and reports `strokeDrawing` while a press that did not start on a control is held, so the frost trail clears under the fingertip. Do not mount the hand in front at build time: it then floats over the loading frost. Stage 2 pane rig parallax on pointer is not wired yet (`rigShift` / `rigLift` in `layoutPaneMesh` stay at zero).
- Frame rate is unmeasured: the in-app browser throttles to 2–6 fps when the window is not in view, even on a static plain page. Measure on a real mid-range phone (M4 done-when).
- Lighting uses Room PMREM and a key light in `installSceneEnvironment` (`src/engine/render/materials/scene-environment.ts`), not the prototype's full matcap and baked-light set.
- Do not spread a list that may be empty into `Object3D.add(...)`: with no arguments three logs an error for every build (Stack with no featured skills did this).
- Do not use stale hover from the prior frame on `pointerdown` without a move: the tap pokes the wrong subject.
- Do not omit `touch-action: none` and `pointercancel` on the scene canvas: the browser keeps a ghost drag after a cancelled gesture.
- Do not set drag base yaw from `rotation.y` on each re-grab: leftover offset stacks and the subject yaws further from rest every time.
- Do not clear `bindView` without restoring hover lift and rest yaw first: lifted meshes and spin linger on the wrong stage.
- Do not raycast twice in `frame` or spread pickables every pick: redundant hits and per-frame allocations hitch scroll.
