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
| Stage text (title corner and beat lines) | `src/panels/**`, `src/styles/content-layer.css`; see § 6a |
| Tests | `tests/engine/stages/dom-stage-host.test.ts`, `tests/app/stage-for.test.ts`, `beat-window.test.ts`, `stack-coin-face.test.ts`, `player.test.ts`, `shipped.test.ts`, `timeline.test.ts`, `explore-cast.test.ts`, `explore-pan.test.ts`, `explore.test.tsx`, `explore-cards.test.ts` |

## 6a. Stage text over the full-screen world (D36)

The world canvas owns the screen; `StageLayer` draws only a title corner and beat lines (`docs/design/stages-redesign.md` §16). The permanent cards, milestone list and headline block are gone; project, milestone and skill lists are on the plain pages, reached from the dock menu (About, Projects, Resume, Earlier versions).

| Piece | Path |
|---|---|
| View model: title, kicker, one counter, beats | `src/panels/stage-view-model.ts` (`stageView`) |
| Title corner: `ink-label` kicker, short title, `ink-pill` counter; Explore keeps only the kicker | `src/panels/stage-title.tsx` |
| Beat windows and slot per stage | `src/panels/stage-text-beats.ts` (`STAGE_BEATS`) |
| Which beats show: one per slot, at most two (one under 768 px) | `src/panels/beat-schedule.ts` (`visibleBeats`) |
| Slot and title rectangles (single source for the layer and the test) | `src/panels/beat-slots.ts` |
| Arrival and exit: `in` then `out` for 0.3 s, instant under reduced motion | `src/panels/use-beat-phases.ts`, `stage-beats.tsx`, `content-layer.css` |
| Explore: the Map/Cards pill, the List switch and list tiles | `src/panels/explore-layer.tsx`, `src/styles/explore-layer.css` |
| Test | `tests/panels/beat-slots.test.ts`, `tests/panels/stage-view.test.ts` |

Beat phrases are site text `stage.<id>.beat-1..n` (EN and VI) in `supabase/seed.sql` and `src/content/snapshot/fixture-stage-text.ts`; they reuse the existing copy split into short phrases. Slots: `tl`, `tr`, `bl`, `br` (22% of the width, 96 px high at 1440; under 768 px all four are one bottom slot above the dock).

- Do not put a card, list or box over the scene: it covers the 3D subject; use a beat, a 3D label or the plain page.
- Do not give two beats in the same slot overlapping windows: the later one replaces the earlier and the earlier vanishes.
- Do not size a slot in CSS: `beat-slots.ts` is the one source the test measures.
- Framing is measured by `tests/engine/world/framing-helpers.ts` (`blockedRects`, `assertFramed`): the viewport minus the HUD band, the dock, the title rect and the slots the stage's beats use at that progress, at 1440×900 and 500×900. Each stage's subject box must be inside the viewport, centred in the middle third, at least a third of the viewport high, and off those rects at 11 progress samples.
- Do not frame a subject by its widest pose: at 500 px the box must be at most about 460 px wide and still a third of the height, so keep stage footprints compact (a shelf as wide as its boards, a V of three crowd members per side).

## 7. Covers

Zero's stages 1 to 4 hand over inside the world (D44): `createHandoverDriver` (`src/app/handover-step.ts`) feeds `stepMotion` as not running while the stage index is below 4, so no veil, rise, recul or camera dolly plays there, and `StageCurtain` mounts only from stage 5. What follows applies to the explorer. Only a stage that ends on a hold shows the hold control (stages 1 and 3): stage 2 runs on into stage 3, and stage 4 advances by itself at 0.99 (`experience-running-step.ts`). The live core (`Experience`) has no hand-over machine: a stage changes when the scroll crosses its boundary, and a hold stage clamps the scroll at its end until the hold completes. The transition is therefore driven from the snapshot, in the style of the neuv reference (the scene recedes, the next one rises). `stepMotion` (`src/engine/stages/covers/handover-motion.ts`) runs once per frame in `src/app/stage-host.tsx` and keeps a `Motion`: `recede` (0 to 1 while the current stage leaves: a hold stage follows its hold progress, so the hold drives the visuals and the transition starts from the hold's end state, Q7; a run stage follows the last `NEAR_END` 8% of its scroll; `cut` and explore stages never recede) and `rise` (1 at a stage change, then decays over `RISE_S` 1.1 s on the wall clock, so it never stalls and ignores scroll speed; none after a `cut` stage). `motionVars` writes on `:root`: `--cover-veil` (opacity of the paper `.cover-layer`, opaque at full recede and for the first part of the rise, so the swap never shows), `--recul` (text-layer scale 1 to `RECUL_MIN` 0.92 and back) and `--drift` (signed depth drift: positive while receding, negative as the next stage settles); `MOTION_REST` is the rest value, also written on stop and under reduced motion (where nothing moves at all). `handoverShot` (`src/app/handover-shot.ts`) applies the same motion to the camera after `applyRig`: dolly back 30% of the camera-to-target distance while receding, and on the rise start 5 units high and crane down to rest; rest motion leaves the shot untouched. DOM text moves by depth: `depthOffset(centreY, height, k)` in `src/panels/depth-offset.ts` is `-(centre - viewport centre) * k` times a gain, written as `--depth-y` on the title (`DEPTH_K.title`) and each beat (`DEPTH_K[slot]`); CSS `translate` multiplies it by `--drift`. The title corner is remounted per stage (`key` in `stage-layer.tsx`) and reveals on enter through `src/motion` (kicker `scrambleTo`, name `revealLines`, counter `revealImage`); beats rise line by line through `BeatText`. `StageCurtain` (`src/panels/stage-curtain.tsx`, styles in `src/styles/stage-curtain.css`, counter text from `curtainCounter`) is also keyed per stage: it scrambles the arriving stage's title and a `002 / 005` counter on the paper veil, with opacity following `--cover-veil` (so it shows only after a handover, never after a `cut` stage), and unmounts after 1.4 s. `.layer--content` fades by `1 - --cover-veil` and scales by `--recul`. `CoverLayer` (`cover-layer.tsx`, mounted in `stage-host.tsx`) renders the veil element and plays the `cut` line: `cutFires(prevIndex, nextIndex)` (`cut-fires.ts`) fires when `coverLeaving` gives `cut` for the stage being left, and it sets `data-play` on `.cover-cut` for a one-shot 150 ms ink frame line (skipped under reduced motion). `COVER_SPECS`, `createHandover` and the other core hand-over files are unchanged and not used by the live shell. Do not scale or move the world canvas or the stage host: the layer measures anchors against their rectangles, so a transform there shifts the actors for the rest of the stage. Screen-anchored actors are placed by `screenToGround` with the moved camera, so they keep their screen spots while the ground and sets recede. Mid-handover frames are caught by sampling `--cover-veil` on `:root` while wheeling and holding Space (a throwaway Playwright spec; software WebGL makes the hold and the rise slow in wall time).

## 8. Press-start

World set `press-start-set.ts` (D41): the green hand under the ice on the loading field; camera `pressStartCameraPath` is one fixed shot. The jelly cast, pedestal, fountain and bubbles are removed. DOM `press-start-stage.tsx`: profile `headline` and `subtitle` only (hidden under the gate).

## 9. Player

World set `player-set.ts` (D41): Zero's stage 1 in Zero's own scene coordinates, ported from the original page's source. The green hand (`fancy_hand_2.glb`, matcap, alpha mask from cell (3,3) of `human_hands.ktx2`) and the human hand (`human_hand_1.glb`, baked skin from cells (0..3, 0) of the same atlas, cross-faded between cells as Zero's `_updateBlendMaterial` does (`skinBlend` in `zero/zero-skin.ts`)) are loaded as they are (`player-hands.ts`, `zero/zero-rig.ts`) and scrubbed with Zero's mapping: frame = hv(t, 0.01, 1) x 0.7 x 557, and 0.7 + 0.3 x easeInOutCubic(hold) during the hold. The hold lasts Zero's 3 s (`holdSeconds` on the segment; stage 3's lasts Zero's 1.5 s), and while it fills Zero's foreground grade sinks the frame to red and black (`zero/zero-grade.ts`: exposure 1 - hold, red tint 0.85 x hold) under a mint ripple ring that speeds up from the centre (strength (0.4 + 0.6 hold) x 0.15, half-width 0.75 - 0.55 hold, faded over 0.5 s when the hold is let go); the grade has no contrast term. The same ring is added to both hands (`zero/zero-hand-ripple.ts`, Zero's `USE_RIPPLE` patch on the matcap and skin materials, intensity 0.4 + 0.6 hold, added in linear light before the colour conversion). The camera is `camera_1.glb`'s baked path (`playerCameraPath`, keys copied into code, quaternions blended without three.js; the baked roll is kept as `CameraShot.roll`, applied after aiming, because Zero copies the whole quaternion). Zero's eight-coin ring (`player-coins.ts`: logo cells of `shards-petals-coins.ktx2`, elastic open and close windows, spin with scroll speed) follows the green hand. The garden is Zero's own screen-space stack (`player-garden.ts`: the six layers of table `fx`, sized rect / 1751 x scale screen heights, centred at `pos`, back to front by depth, with the pointer parallax at 0.07 x depth) on the camera, plus one god-ray strip added on top; it fades in over t 0.5 to 0.7. Zero's petals (`player-petals.ts`, shaders `$y`/`eb` copied in `player-petal-shader.ts`) are 450 instanced bent quads in a box (1.7, 0.7, 1.1) centred x -0.5, moved each frame to 0.7 ahead of the camera on the world's axes, sliding in from the right and swirling as hv(t, 0.25, 0.85) rises; a petal that wraps close to the camera fills part of the frame, as on the original page. The jelly hero, board, podium and orbit files are removed. Zero's portal disc (`player-portal.ts`: the bills' burn shader, direction in2out, mint ember widening as it opens) covers the camera with white over t 0 to 0.43 and burns open from the centre. The cyan sky crossfades to white over t 0.1 to 0.5 before the garden, as Zero's background does. Zero's finger idle (`zero-rig.ts` `idle`) runs on both hands: every finger bone turns about x by sin(2 pi time x 0.5 (1 + 5% per finger) + phase) x 7e-4 rad x (1, 0.6, 0.35) by joint, faded in while the scroll stands still and out while it moves (rate 3); it is as slight as on the original page. Zero's stage 1 background A is computed as in Zero (`zero/zero-dual-radial.ts`: base [110, 200, 230], glow [170, 235, 215], centres (0.5, 0) and (0.5, 1), radii 0.85 and 0.7, mix min(1, top + bottom)); it is not yet drawn as the stage's backdrop, which still uses the old cyan sphere. Not yet built: drawing that backdrop.

## 10. Shipped

World set `shipped-set.ts` (D41): Zero's stage 2 in Zero's own scene coordinates, ported from the original page's source. The human hand (`human_hand_2.glb`) cross-fades through its eleven baked skin cells (`zero/zero-skin.ts`) and eases toward the scroll by 0.15 a frame, as Zero's does; the camera is `camera_2.glb`'s baked path (`createShippedCameraPath`, progress 0.2898 + t x 0.7102 x 0.9, shared maths in `stages/baked-camera.ts`). The camera keeps the baked roll, so the raised arm stands upright as on the original page (do not drop it: the arm leans toward the bottom-right). Screen-space layers ride on the world camera (the set context now carries it, and sets hear `shown(on)` from the host): Zero's red curtain clip (`props/zero-video-plane.ts`, scaled each frame to cover the view at any aspect, as Zero's full-screen background pass does; do not leave it a fixed size: a narrow screen shows the hall colour above and below it), Zero's black `stage2Foreground` overlay (`zero/zero-radial-pull.ts`: clear at the top, dark in the bottom corners, cleared round the centre) and the floating shards (`shipped-shards.ts`: `glass_shards.glb`, seven pieces rising past the camera with Zero's start and end poses and the six stat cards from `shards-petals-coins.ktx2`, nine behind). From t 0.85 the hand fades out and, over t 0.93 to 1, the curtain gives way to Zero's leather tiled eight times. The shards refract what is behind them (three's transmission with dispersion 0.15 and Zero's `frost_normal` at 0.3, tiled 3x3, in place of Zero's own refraction pass). Zero's gate 1 to 2 plays when the stage arrives at its start (`shipped-gate.ts`): the solid black pane of `stage2_glass-shatter.glb` (no camera in the file; framed for Zero's fov 35 from z 2, widened in x and y for this camera) covers the frame and breaks away over 3 s, scrubbed at min(1.2 s, 1) with s = (o - 0.15) / 0.85, while the red and black of the hold lifts over the first 0.2 s (c = 1 - 15 o). The pane draws in the opaque pass without depth, so the transparent hand stays in front of it, standing in for Zero's hand holdout mask. Not yet built: the hand and camera playing frames 0 to 142 during the gate (the hand waits at stage 2's first frame), the curtain zoom, `But,` (Zero only shows it when the gate runs without a completed hold).

## 11. Stack

World set `stack-set.ts` (D41): Zero's money beat, ported from the original page's source. Ten bills (`stack-money.ts`, Zero's own bill table: position, rotation, scale and burn window per bill) cut from `leather-money-shreds.ktx2` burn with Zero's shader copied verbatim (`stack-burn-shader.ts`: radial distance field plus fbm, char band, flickering HDR ember band) and tumble towards the camera over t 0 to 0.35; 150 additive embers (`stack-embers.ts`, Zero's point shaders) drift round them; the backdrop is Zero's radial green (134 163 144 to 34 52 42). The scene works 20 times larger than Zero's. After t 0.35 the tunnel, sixteen certificates (`stack-certificates.ts`: Zero's `Zx` table, ten-strip geometry and its tearing shader, `uShredProgress = hv(t, 0.45, 0.9) x 2.5`) and six money clippings (`stack-clippings.ts`: Zero's `tS` table and waving shader) ride a group turned round so each keeps Zero's distance from the camera while Zero's camera flies down the tunnel; the world camera's far plane is 800 for this. Camera `stackCameraPath` pulls back from 0.19 to 2 (scaled) as on the original. From t 0.85 Zero's green tunnel (`stack-tunnel.ts`: eight chained copies of `tunnel_new_new.glb`, Zero's colours and the travelling emissive band patched into the standard material) comes at the camera, turned round because this camera looks -z. The camera rolls as Zero's does (`stackRoll`, carried as `CameraShot.roll` and applied after aiming in `world-layer.ts`): 0 to 90 degrees with the pull-back over t 0 to 0.35, then back to level over t 0.35 to 0.385 (easeInOutQuad) while Zero's camera turns round; the turn itself stays with the flight group, and the text sprites stay level as Zero's separate text pass keeps them. The tunnel carries Zero's full shader patch (`stack-tunnel-shader.ts`): the travelling pulse, black bands every 0.67 that leave only thin lit rings (rgb x (1 - mask), width 0.445), the entrance fade of the first copy (alpha by model y over its first 20%) and a glow band 7 ahead of Zero's camera (#9db9a5, strength 0.9 from t 0.85). `tunnel_new_new.glb` holds one mesh and no plane, so there is no exit plane to keep. The backdrop fades to black over t 0.55 to 0.7 (plane opacity and sky colour), and the sky sphere is 740 so the far plane (800) never cuts it. During the end hold Zero pulls its camera 1.5 back by smoothstep(hold) (applied to the flight group's Zero camera z) and the pulse runs 3x faster, 4x brighter and 1.3x denser. Stage 4 opens with Zero's white flash (1 to 0 in 0.3 s, power2.out, over everything). Not yet built: Zero's 3 s gate between the hold and stage 4 (the flight into the tunnel, the spin, the white centre reveal) because the core has no timed segment after a hold. Zero's dust (`stack-dust.ts`, shaders `Ax`/`jx`: 250 grey additive points in x, y within +-1.5 and z 10 to 25 of Zero's scene, drifting, faded by depth 0.3 to 12) rides the flight group and shows with the certificates (hv(t, 0.385, 0.455)). Zero's portal disc (a 0.06 circle of `stage3_money-hand.webp`, the stage-2 hand seen through the first bill) rides that bill at (-0.022, 0, 0.01), scaled (0.88, 1.05), and fades out over t 0 to 0.056. The stage 4 text group scales from 0 to 1 over 2 s (power2.out) as the stage opens.

## 12. Timeline

World set `timeline-set.ts` (D41): Zero's stage 4, ported from the original page's source. On white, the camera stands at the origin looking down -z (`timelineCameraPath`, fov 30) and flies through Zero's cloud deck (`timeline-clouds.ts`: 17 depth rings, about 480 quads in six instanced meshes, one per cell of `clouds.ktx2`, moved by smoothstep(t) x 30, drifting sideways faster while scrolling, faded as they pass the camera and far away, all gone over the last 10%); in place of Zero's aerial city the owner's card floor shows behind the clouds (D45): the set clears the canvas to transparent (`WorldSetContext.clear`, applied by `world-layer.ts` through `setClearAlpha`) and holds a white sheet 40 units ahead opaque until 35% of the scroll, clearing it by 85% (`timeline-sheet.ts`: scroll-driven, not Zero's 3.5 s clock, owner 2026-12-03, so the floor stays hidden for most of the stage; the cloud deck has 1.6 times Zero's count, `DENSITY`), and `ZeroFloorBackdrop` (`src/panels/zero-floor-backdrop.tsx`, mounted under the world canvas in `stage-host.tsx`) draws the explorer's `CardFloor` there while stage 4 is active, as a picture only (inert, hidden from assistive tech). The floor does not zoom with the scroll as Zero's city does. DOM: the year meter stays; the ink tip cards are hidden (`.timeline .timeline__tips`, scoped to win over `timeline.css`). Segment length **368** vh, Zero's own (`src/content/stages.ts`). Not yet built: the `Introducing` / `zero` wordmark, the tunnel pulse and white reveal of the gate before it, the lens blur.

## 13. Explore

Stage 5 opens on the card floor (D40): `explore-view.tsx` renders `explore-cards.tsx` (the shared `CardFloor` from `src/components/cards/`, fed by `explore-card-items.ts`) or, after the Map pill, the map below. `explore-mode.ts` holds the choice (plain state, no React; `use-explore-mode.ts` is the hook), and `explore-set.ts` sets `root.visible` from it so the town is not drawn under the cards. The floor wears the map's inked frame (`.explore-map--cards`) and keeps the map's input rules: wheel and touch stop at the floor (the story scroll listens on `window`), WASD and left/right pan, up/down still scroll the story. Each arrival at stage 5 reels the floor with no scroll needed (D49): `arriveAtExplore()` (`explore-reel.ts`, called when `ExploreLayer` mounts) makes `CardFloor` run past 16 cards, fast and then slowing, and stop square on one (`reelTarget` and `reelEase` in `floor-math.ts`, `useFloorPan` in `use-floor-pan.ts`). A grab stops the reel. The Explorer's floor never plays the entry wave (cards stand, then fall; `fallsIn`); the Works Cards layout and the stage 4 backdrop keep it.

Map: World set `explore-set.ts`: zones, roads, props and pins from snapshot `exploreMap` / `explorePins`; optional GLB replaces the code ground. Full-viewport `explore-map.tsx` input layer; pan shared via `explorePanBridgeRef` with `explore-input.ts` (drag, pinch, wheel, WASD arrows). DOM `explore-marker-card.tsx`: yellow tip with title, category, year, role, stack chips, link. Cast `createExploreCast()` guide points at `exploreOpenPinRef`. List/grid path unchanged in `src/panels/explore-layer.tsx`. Map data: `docs/features/content/README.md` § Explore map.

## 14. World integration

All six stages export `cast` and `cameraPath`. `StageHost` calls `worldLayer.show(id)`, `setHost.update(t, time, hold)`, and `frame(poses, shot)` each tick. Casts use fixed pose arrays and `world` coordinates; do not allocate per frame. Jelly rules: `jointPose`, `walkPhase` with scaled distance, tier `low` halves crowd.

- Do not feed `walkPhase` an unscaled distance for a scaled actor: the legs skate.
- Do not allocate a pose per frame: pass one `out` object to `jointPose`.

- Explore names the pin under the pointer: `ExploreMap` picks it once per frame while no button is down (`pickExplorePin`), `ExploreCursorChip` trails the pointer with `followPointer` (expo lag 0.35 s) and scrambles the project title in with `scrambleTo`. The map's cursor becomes a pointer over a pin; touch devices (`hover: none`) get no chip.

## Known gaps

- Content question: Timeline subtitle "2021 to today" vs first sign year 2018 — copy unchanged until the owner decides.
- Stack counter tracks landed coins only; owner may want flip state on a separate DOM control (W6).
- `press-start-stage.test.tsx` still expects dontlookup `coin.png` imgs in the marquee (removed in Wave 3).
- Explore keeps pan/zoom across stage changes; no reset control. No on-screen joystick (D27).
- Without WebGL, counters and text remain; no 3D subjects or characters.
- Covers unscreenshotted; Shipped 4+ cards layout unscreenshotted at 1440/500.
- Owner acceptance pending for Wave 3 fidelity shots and unit test run.

The sequence of the Zero University page that these stages copy is in [zero-reference.md](zero-reference.md).
