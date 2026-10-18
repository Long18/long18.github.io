# Stages

Status: Built (DOM host + six world sets; screenshots and unit tests await owner confirmation)

`StageHost` (`src/app/stage-host.tsx`) mounts the DOM stage host and the lazy world canvas, and drives both from the experience store every animation frame. Decision **D35** (design `docs/design/stages-redesign.md` §14): drawn subjects and jelly people live in `src/engine/world/**` sets; DOM components keep text, counters and info cards. Stage bodies are still CSS-variable driven (**D33**). See `docs/features/world/README.md`.

## 1. Stage view contract

`StageView` in `src/engine/stages/stage-view.ts`:

| Field | Role |
|---|---|
| `id` | Stage id (`press-start`, `player`, `shipped`, `stack`, `timeline`, `explore`) |
| `Component({ ctx })` | Rendered once into the stage's section; re-rendered only on a locale change |
| `vars(t)` | Pure: CSS custom properties for local progress `t`; `vars(1)` is the end state |
| `hold(p)` (optional) | Pure: merged over `vars` while the gate is held |
| `update(dt)` (optional) | Counters or pan state; returns vars, or `null` when idle |
| `cameraPath(t)` (optional) | Pure: perspective `CameraShot` for the world layer |
| `cast?(t, layout, time, hold?)` | Pure: jelly poses; prefer `world: { x, z }` |

`StageContext` (`stage-context.ts`, re-exported from `stage-view.ts`) carries the content snapshot, locale, quality tier, reduced motion, narrow viewport, the host's `DisposalTracker`, and `send` for intents.

Rule: `vars` holds no state, so a jump straight to `t` gives the same result as scrolling there. Do not keep progress inside a stage: a jump then shows a stale frame.

## 2. Host

`createDomStageHost(el, views, ctx)` in `src/engine/stages/dom-stage-host.ts` makes one `<section class="stage" data-stage>` per view and renders its component once. `show(id)` toggles `hidden` and returns early when the id is unchanged. `frame(t, hold, dt)` writes onto the shown section with `applyVars`, in order, so later writes win: `vars(t)`, then `hold(p)` while the gate is held, then `update(dt)` when it returns vars. Under reduced motion the host passes `t = 1`, so every stage shows its end state at once. When the hold is released the host writes `hold(0)` once, so hold keys do not stay stale. `update` output is never reset, so a stage's `vars` must cover the keys `update` writes. `setLocale(l)` reloads the snapshot and re-renders each root once; `stop()` removes every section, unmounts the roots in a microtask (React warns on a synchronous unmount during a render or cleanup) and releases the tracker. The fourth and fifth parameters inject a mounter and a section factory so tests run in Node without a DOM.

`stageFor(snapshot)` (`src/app/stage-for.ts`) maps the snapshot's content stage ids `1`–`5` to `player`, `shipped`, `stack`, `timeline`, `explore`, and gives `press-start` at `t = 0` while loading or at the gate. `StageHost` uses it every frame, sends `sceneReady` after the first `show`. The circle-drawing gate input was removed; the hold pill in `src/hud/hud-gate.tsx` is the gate.

- Do not leave sections in the host element on `stop`: StrictMode's double mount in development then shows twelve stages.

## 3. Placeholders and registry

`stageViews()` in `stage-registry.ts` lists the six stages in scroll order. Each starts as `placeholderStage(id)` (`placeholder-stage.tsx`): the stage headline from `stageCopy` in `.ink-label`, and `vars(t) = { '--t': t }`.

## 4. Beat windows, configuration and disposal

- `beat-window.ts`: `beatWindow(t, a, b)` ramps a beat's local range; `beatActive` tests membership; `shippedCardIndex` and `steppedIndex` feed the text panels.
- `stage-config.ts`: `resolveStageConfig(base, low, tier)` deep-merges the `low` object on the `low` tier.
- `disposal-tracker.ts`: tracks disposables, listeners, timers and an `AbortSignal`; `release()` is safe to call twice.
- `stage-segment.ts` and `empty-stage.ts`: content stage to core `Segment` (length, gate, cover).

## 5. Stage data

`stage-data.ts` resolves snapshot rows per stage: `stageDataShipped`, `stageDataStack`, `stageDataExplore`. Their types live in each stage folder: `shipped/shipped-data.ts`, `stack/stack-data.ts`, `explore/explore-data.ts`. Timeline reads its own rows through `timeline/timeline-snapshot-data.ts` (`timelineData`). `stack/skill-icons.ts` resolves a skill's `simple-icons` mark (D25). `explore/explore-map-events.ts` carries the one window event the explore panel listens to (`emitExploreOpen` / `onExploreOpen`).

## 6. Source folders

| Area | Path |
|---|---|
| Contract | `src/engine/stages/stage-view.ts`, `stage-context.ts` |
| Host | `src/engine/stages/dom-stage-host.ts`, `src/app/stage-host.tsx`, `src/app/stage-for.ts`, `src/styles/scene.css` |
| Registry and placeholders | `src/engine/stages/stage-registry.ts`, `placeholder-stage.tsx` |
| Stage text panels | `src/panels/**` |
| Tests | `tests/engine/stages/dom-stage-host.test.ts`, `tests/app/stage-for.test.ts`, `beat-window.test.ts`, `stack-coin-face.test.ts`, `player.test.ts`, `shipped.test.ts`, `timeline.test.ts`, `timeline-explore-cast.test.ts`, `explore-pan.test.ts`, `explore.test.tsx` |

## 7. Covers

`CoverLayer` (`src/engine/stages/covers/cover-layer.tsx`, mounted in `src/app/stage-host.tsx`) is one `.cover-layer` element above the stage host. Each frame it reads `snapshot.handover`, sets `data-cover` when the kind changes, hides itself when there is no handover, and writes `coverVars(kind, t)` (`cover-vars.ts`) with `applyVars`. Variables: `--cover-t` always, then `--cover-y` (paper, 100 to 0 to -100 %), `--cover-draw` (shatter, dashoffset 1 to 0 to 1 on one `pathLength="1"` path through `url(#ink-wobble)`), `--cover-r` (tunnel iris radius, 150 to 0 to 150 vmax). `cut` has no progress variable; core hands it over at once, so `cutFires(prevIndex, nextIndex)` (`cut-fires.ts`) fires when `coverLeaving` (`cover-kind.ts`, shared with core) gives `cut` for the stage being left, and `CoverLayer` sets `data-play` on `.cover-cut` for a one-shot 150 ms ink frame line (skipped under reduced motion). Values are 0 (fully covering) at `COVER_SPECS[kind].swapAt`. `shatter.needsOutgoingFrame` is `false` because there is no frame capture any more. Under reduced motion core hands over as `cut` and the layer is `display: none`.

## 8. Press-start

World set `press-start-set.ts`: pedestal, coin fountain, crowd layout. Cast `createPressStartCast()` uses world `{ x, z }`; camera `pressStartCameraPath` plus slow orbit via `syncPressStartOrbit(time)`. DOM `press-start-stage.tsx`: profile `headline` and `subtitle` only. Without WebGL: name and role still show; no trio or fountain.

## 9. Player

World set `player-set.ts`: podium, ink-framed YRS board (`player-board.ts`), 3D pop coins driven by `playerVars` `--bar`. Cast `createPlayerCast()`; camera `playerCameraPath`. DOM: empty `.player` host (`aria-hidden`); copy and game label stay in panels. `player-data.ts` still supplies years for the board texture.

## 10. Shipped

World set `shipped-set.ts`: 3D shelf and colour project boards landing on `shippedMark`. Cast `createShippedCast(covers)` with world poses; camera `shippedCameraPath`; `hold(p)` leans crowd via cast phase. DOM: `shipped-stage.tsx` counter only (`--shipped` CSS counter). Factory `shippedStage(snapshot)` closes over featured project covers.

## 11. Stack

World set `stack-set.ts`: lathe basin and 3D skill coins (`stack-coin-mesh.ts`, `COIN_MESH`). Cast `createStackCast(coins)`; camera `stackCameraPath`. DOM: `StackBoard` skills counter (`stack-vars.ts` `--collected` = landed coins, not flips). Tap-to-flip and DOM coin buttons were removed (world canvas is `pointer-events: none`). Keyboard users rely on plain page skills list.

## 12. Timeline

World set `timeline-set.ts`: tube road `timeline-road-mesh.ts` on `timeline-road-curve.ts`, signposts at `signMark(i, n) = i / n` (W3: first milestone active at `t = 0`). Cast `createTimelineCast(n)` on the curve; chase camera `timelineCameraPath`. DOM: year meter and `.timeline__tip` cards only (`timeline-vars.ts` `--active`, `--year`). Segment length **150** vh (`src/content/stages.ts`). Panel list uses `timeline-current-rows.ts` with the same `activeYear` rule.

## 13. Explore

World set `explore-set.ts`: zones, roads, props and pins from snapshot `exploreMap` / `explorePins`; optional GLB replaces the code ground. Full-viewport `explore-map.tsx` input layer; pan shared via `explorePanBridgeRef` with `explore-input.ts` (drag, pinch, wheel, WASD arrows). DOM `explore-marker-card.tsx`: yellow tip with title, category, year, role, stack chips, link. Cast `createExploreCast()` guide points at `exploreOpenPinRef`. List/grid path unchanged in `src/panels/explore-layer.tsx`. Map data: `docs/features/content/README.md` § Explore map.

## 14. World integration

All six stages export `cast` and `cameraPath`. `StageHost` calls `worldLayer.show(id)`, `setHost.update(t, time, hold)`, and `frame(poses, shot)` each tick. Casts use fixed pose arrays and `world` coordinates; do not allocate per frame. Jelly rules: `jointPose`, `walkPhase` with scaled distance, tier `low` halves crowd.

- Do not feed `walkPhase` an unscaled distance for a scaled actor: the legs skate.
- Do not allocate a pose per frame: pass one `out` object to `jointPose`.

## Known gaps

- Content question: Timeline subtitle "2021 to today" vs first sign year 2018 — copy unchanged until the owner decides.
- Stack counter tracks landed coins only; owner may want flip state on a separate DOM control (W6).
- `press-start-stage.test.tsx` still expects dontlookup `coin.png` imgs in the marquee (removed in Wave 3).
- Explore keeps pan/zoom across stage changes; no reset control. No on-screen joystick (D27).
- Without WebGL, counters and text remain; no 3D subjects or characters.
- Covers unscreenshotted; Shipped 4+ cards layout unscreenshotted at 1440/500.
- Owner acceptance pending for Wave 3 fidelity shots and unit test run.
