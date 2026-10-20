# World

Status: Built (Wave 3; owner has not confirmed screenshots or unit tests on device)

One persistent perspective `three` scene under the DOM stages (decision **D35**, design `docs/design/stages-redesign.md` §14). Headlines, panels, counters and info cards stay SVG/DOM; each stage's focal subject, jelly people and props live in world space on a paper ground plane.

## 1. Contract

`WorldSet` and `WorldSetFactory` in `src/engine/world/sets/world-set.ts`:

| Piece | Role |
|---|---|
| `WorldSetContext` | `snapshot`, `tier` (`high` \| `medium` \| `low`), `reducedMotion` |
| `WorldSet` | `root` (`Object3D`), `update(t, time, hold)`, `dispose()` |
| `WorldSetFactory` | `{ stageId, build(ctx) }` — one default export per stage |

`createSetHost` (`src/engine/world/sets/set-host.ts`) discovers every `src/engine/world/sets/<dir>/<name>-set.ts` via `import.meta.glob` and registers factories by `stageId`. No shared registry file: parallel work only adds a folder. On first `show(stageId)` the host builds the set, parents `root` under the world scene, and reuses it on later visits. Only one set is visible at a time; `dispose()` tears down every built set when the layer stops.

Rule: geometry, materials and textures are created in `build`; `update` only mutates transforms, visibility and uniforms; nothing allocates per frame.

## 2. Layer and canvas

`createWorldLayer` in `src/engine/world/world-layer.ts` owns the renderer, the persistent scene (unlit paper ground with an ink-line `DataTexture` from `ground-texture.ts` plus a `ShadowMaterial` overlay, fog to paper, hemisphere + sun light from `world-lights.ts`, shadows on `medium`/`high`), jelly actor pool under `src/engine/world/actors/**`, and the set host.

`src/app/world-canvas.tsx` lazy-loads the layer after first paint and marks critical boot unit `boot:world` done when mounted (`src/engine/core/loading/boot-unit-ids.ts`). `src/app/stage-host.tsx` sits the canvas under `.stage-host` (see `src/styles/scene.css`: fixed, below the DOM host, `aria-hidden`, `pointer-events: none`), passes each frame's `cast` poses and optional `cameraPath(t)` shot, and calls `setHost.update(t, time, hold)`.

Architecture: `three` may import only under `src/engine/world/**` (`tests/architecture.test.ts`). `src/engine/core/**` stays free of `three`.

## 3. Camera

Pure helpers: `cameraAt` in `src/engine/world/camera-path.ts`, `CameraShot` in `camera-shot.ts`, default dollies in `default-shots.ts`. Each `StageView` may export `cameraPath(t)` returning position, target and fov; the host falls back to defaults when omitted. Press-start also syncs a slow ±8° orbit via `syncPressStartOrbit(time)` because orbit is time-based, not scroll-based.

Explore is special: pan/zoom from `explore-pan.ts` drives `exploreCameraShot` and shares state through `explorePanBridgeRef` so the set, camera and input layer stay aligned.

## Rules

- Do not light the ground with a standard material: it reads grey against the paper fog and page; keep it unlit and take shadows from the overlay.
- Do not draw an ink outline by scaling the mesh or by a separate rim mesh: capsule ends stretch into thick rings, rims z-fight faces into shards. Use `inkShell` (geometry pushed out along welded normals, drawn `BackSide`) for jellies and coins.
- Do not let an arm hang against the body: its shell is swallowed and the line breaks into a "C". Arms splay outward (`JELLY.arm.splay`, rotation order `ZXY`) and arm ink is pulled slightly toward the camera in depth (`armOutline`).
- Do not stand actors inside a prop: the floor or pedestal slices the leg shell into spikes. Pass the floor height as `pose.world.y` (the press-start trio stands on the pedestal top).
- Do not place press-start trio slots closer than a trio body width (about 1.4): the bodies cut into each other and the outline between them disappears.
- Do not build world textures from `document`: unit tests run without a DOM and the layer then throws on create.

## 4. Actors and props

Jelly people: `src/engine/world/actors/**` (types, `jointPose`, `walkPhase`, `buildJellyPerson`, `jelly-kit`). Casts return `world: { x, z }` on the ground plane; depth sorting is in camera space. Legacy CSS-pixel poses still raycast through `screen-to-ground.ts` when `world` is absent.

Coins: `InkCoin` (`src/components/ink/ink-coin.tsx`) in the DOM; `COIN_MESH` / `build-coin-mesh.ts` and skill marks as `CanvasTexture` in world sets. Dontlookup `coin.png` is no longer used.

## 5. Stage sets and casts

| Stage | Set module | Camera | Cast highlights | DOM keeps |
|---|---|---|---|---|
| `press-start` | `sets/press-start/press-start-set.ts` (pedestal, coin fountain) | `press-start-camera.ts` | Trio on pedestal; crowd world poses | Name, role (`press-start-stage.tsx`) |
| `player` | `sets/player/player-set.ts` (podium, ink-framed YRS board, 3D pop coins) | `player-camera.ts` | Walker and mates on the podium; bar from `t` | Empty host; copy in panels |
| `shipped` | `sets/shipped/shipped-set.ts` (ink shelf as long as its boards, colour covers) | `shipped-cast.ts`, `shipped-camera.ts` | Carriers bring boards to shelf marks | Empty host; the counter is the title-corner pill |
| `stack` | `sets/stack/stack-set.ts` (lathe bowl with a floor, coins heaped in flat layers) | `stack-cast.ts`, `stack-camera.ts` | Carriers drop coins into basin | Empty host; the counter is the title-corner pill |
| `timeline` | `sets/timeline/timeline-set.ts` (tube road, signposts) | `timeline-camera.ts` chase on road curve | Runner and spawns on `timeline-road-curve.ts` | Milestone tips |
| `explore` | `sets/explore/explore-set.ts` (zones, roads, props, pins; optional GLB ground) | `explore-camera.ts` | Guide at map corner; points at open card | Input layer + `explore-marker-card.tsx` |

Factory pattern for data-dependent stages matches `shippedStage` / `stackStage` / `timelineStage` in `src/engine/stages/**`.

## 6. Quality tiers

| Tier | World |
|---|---|
| `high` / `medium` | Full crowd, ink outline on jellies and road hull, shadows on medium/high, DPR from quality manager |
| `low` | Half crowd (every other `crowd` pose skipped), no outline pass, DPR 1, simpler explore meshes |
| No WebGL | Layer never mounts; DOM text, counters and plain mode still work; no characters or 3D subjects |

## 7. Tests (written, not run in Wave 3 workers)

`tests/engine/world/**` (camera, screen-to-ground, world-layer with injectable renderer), `tests/engine/world/sets/*` layout/curve tests, stage cast tests updated for world coordinates.

- Cameras follow design §16: each frames its subject in the centre third at 1440 and 500, see `docs/features/stages/README.md` §6a for the measured rules. Do not leave a model's origin at its centre on the ground (the YRS board was half buried): lift it by its half height.
- Do not size a set so the 500 px view fits it and the 1440 px view inherits that zoom: boards shrank to 60 px. A `CameraShot` may carry `fitAspect`; below that aspect `effectiveFov` widens the vertical fov, so wide screens keep the tight shot (shipped, player use it).
- Do not stand actors closer than their body width (about 0.55 world units at scale 0.65): shipped crew clumped. The shipped crew is scaled to 0.65 so the shelf and boards stay the subject.
- Do not draw a canvas font with an unquoted family that has a digit (`Baloo 2`): the whole `font` string is dropped and the old size stays. Quote it.
- Do not place a set's signs on the camera's lane: the timeline signs stand at the road's left edge, and the camera aims ahead of the runner.
- Do not leave textures that decode late (Explore covers) to the frame that first shows them: 25 uploads made one 230 ms frame at the Explore entry. `createLateTextureWarmer` uploads one per frame.

## Known gaps

- Entry bundle must not pull `three`; stage views load in a separate chunk after first paint. Prewarm calls `renderer.compile` and `initTexture` on built sets (§15 Q8); use `?frameProbe=1` in dev for transition rAF ms via `window.__frameProbe`.
- Stack tap-to-flip was dropped with the DOM coin buttons; the counter tracks landed coins via `--collected` only (W6 ASK: owner may want flip state on a separate DOM control).
- `press-start-stage.test.tsx` still expects `coin.png` marquee imgs; update when unit tests run.
- Loader CSS may still target `img` for coins; W1 noted retargeting `.ink-coin` in `loader.css` / `press-start.css` / `player.css`.
- No measured frame cost on a mid-range phone; no owner screenshots at 1440 px / 500 px for world sets.
- Optional explore GLB and map migration are local-only until the owner approves remote apply (D28).