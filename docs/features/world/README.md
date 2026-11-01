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

Pure helpers: `cameraAt` in `src/engine/world/camera-path.ts`, `CameraShot` in `camera-shot.ts`, default dollies in `default-shots.ts`. Each `StageView` may export `cameraPath(t)` returning position, target and fov; the host falls back to defaults when omitted. Press-start is a looping film on clock time (the gate holds `t = 0`): the set writes the shot with `syncPressStartFilm(time, hold, reduced, aspect)` and `pressStartCameraPath` returns it, see the press-start gate section below.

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
| `press-start` | `sets/press-start/press-start-set.ts` (pedestal, coin fountain, bubbles, effects) | `press-start-camera.ts` reads `press-start-film.ts` | Trio on pedestal; three crowd pairs talk in turns | Name, role (`press-start-stage.tsx`) |
| `player` | `sets/player/player-set.ts` (podium, ink-framed profile board, orbiting skill coins) | `player-camera.ts` | Hero turns slowly on the podium; mates cheer at level-up | Empty host; copy in panels |
| `shipped` | `sets/shipped/shipped-set.ts` (ink shelf as long as its boards, colour covers) | `shipped-cast.ts`, `shipped-camera.ts` | Carriers bring boards to shelf marks | Empty host; the counter is the title-corner pill |
| `stack` | `sets/stack/stack-set.ts` (lathe bowl with a floor, coins heaped in flat layers) | `stack-cast.ts`, `stack-camera.ts` | Carriers drop coins into basin | Empty host; the counter is the title-corner pill |
| `timeline` | `sets/timeline/timeline-set.ts` (tube road, signposts) | `timeline-camera.ts` chase on road curve | Runner and spawns on `timeline-road-curve.ts` | Milestone tips |
| `explore` | `sets/explore/explore-set.ts` (code-built island, see below; optional GLB ground) | `explore-camera.ts` | Guide at map corner; points at open card | Input layer + `explore-marker-card.tsx` |

Factory pattern for data-dependent stages matches `shippedStage` / `stackStage` / `timelineStage` in `src/engine/stages/**`.

### Player profile screen

Stage 1 reads as a game profile. `player-board.ts` paints a 2x `CanvasTexture` (`player-board-face.ts`, repainted once `document.fonts.ready` resolves): name, class (`profile.role`), base (`profile.location`), `LV` = years from `playerData`, and three stats from `playerProfile` in `player-data.ts` (published game-category projects, skill rows, company of the latest experience row). A 3D XP bar over the painted track fills with `t` from 0.5. The top skills (`stageDataStack` coins, else featured skills, at most `ORBIT_MAX`) circle the hero as `buildStackCoin` coins (`player-orbit.ts`, pose in `player-orbit-pose.ts`). Labels are `stage.player.profile-*` site_text (fixture copy fills a key that is not yet published); the four beat lines are `stage.player.profile-beat-1..4`, so older published `beat-*` rows do not leak in. `player-framing.test.ts` checks board, hero, coin ring and mates at every keyframe at 1440 and 500.

- Do not give a board label a hardcoded string: it must come from `stage.player.profile-*`, or it stays English in Vietnamese mode.
- Do not draw the board canvas before fonts load and leave it: it keeps the fallback font; repaint on `document.fonts.ready`.
- Do not put the coin ring wider than the gap to the board: coins clip through the board face.

Known gap: the class line shows `profile.role` ("Game Developer" in the seed), not "Game Engineer"; the owner edits the profile row.

### Press-start gate (alive)

The gate is a small piece of theatre on `time`, not on scroll. Owner brief: after the models load they must not just stand there.

- **Conversations** (`press-start-talk.ts`, pure): `PRESS_GROUPS` in `press-start-layout.ts` pairs the cast (A left and B right of the pedestal, C far back either side of the fountain, D the yellow and blue on the pedestal; red keeps pointing). `talkState(group, time)` gives speaker, listener, bubble face, reaction and `quiet` from `time` alone (turns of 2.4 s, groups staggered). The speaker plays `talk` (head nods, small alternating hand gestures in `joint-pose.ts`); the listener idles, then in the turn tail jumps, cheers, or the speaker kicks a coin to the listener on a short arc (`press-start-kick.ts`). C and D take turns being quiet so their bubbles do not stack. The cast (`press-start-cast.ts`) and the set both call the same functions, so nothing is passed between them.
- **Bubbles** (`press-start-bubbles.ts`, `press-start-bubble-art.ts`): one ink bubble (paper fill, ink outline, tail) per group, facing the camera, over the speaker. Each face is drawn once to a 2x `CanvasTexture` (gamepad, coin, `!`, `?`, or one of `stage.press-start.bubble-1..6` from content) and repainted when `document.fonts` is ready. Pop-in overshoots, fade-out ends before the next turn. A turn opens with the typing dots (`BUBBLE_TYPING`, `TYPING_S` = 0.5 s, `bubbleFaceAt`) and then shows its icon or one of the six words; a word missing from the snapshot falls back to the fixture copy in `fixture-stage-text.ts` (the CI fetch fills the same rows), never to dots.
- **Dropped people** (`src/engine/world/loader-game/`, `press-start-cast.ts`): during loading the visitor can drop up to 12 jelly people (see `docs/features/loader/README.md`). `createPressStartCast` appends them after the nine named actors from `loaderDrops` (poses pooled, `crowd` not set, so tier `low` keeps them) and they cheer and jump with the hold like the rest. The pedestal, trio and crowd pairs A and B are keep-out circles. `WorldLayer.pointerRay` gives the pick ray.
- **Camera** (`press-start-film.ts`): an 18 s loop on `time`: wide, push in on pair A, wide, a slow orbit, push in on pair B, wide; smooth between keys, first and last key equal. `filmViewFor(aspect)` pushes harder on landscape and lifts the subject on portrait so the pedestal clears the name (500 px) and the hold pill (1440 px). The pointer rig still applies on top.
- **Effects** (`src/engine/world/effects/point-pool.ts`, `sprite-textures.ts`, `press-start-effects.ts`): pooled `Points` for dust where a jump lands, glints on the fountain coins and the confetti burst; fixed arrays, nothing allocated per frame.
- **Hold** (`hold` 0..1): above 0.12 everyone turns toward the camera and every bubble shows `!`; the camera eases to `holdShot`; from 0.8 all cheer, from 0.92 all jump, and confetti bursts at 0.85.
- **Reduced motion**: time is 0, so the cast stands in a still pose (one talker per pair), bubbles are static, the camera stays on the wide shot, no particles.
- **Tier low**: crowd pair B is hidden (crowd flags are listed A B A B so the layer's every-other rule removes only B; its bubble and coin go too), no glints, fewer confetti.
- Do not flag both members of a crowd pair in an order that alternates them (`A0 A1 B0 B1`): the low tier hides every second flagged actor and every pair loses its partner.
- Do not read `time` for the camera inside `cameraPath(t)`: it only gets scroll progress, which is 0 at the gate. The set writes the shot each frame instead.
- Do not make the zoom keys tighter without running `tests/engine/world/press-start-framing.test.ts`: the trio, the focus pair and their bubbles must stay inside the HUD and dock bands at 1440 and 500.
- Do not stand a crowd pair behind the pedestal trio on screen, or a fountain coin between the camera and an actor: `press-start-framing.test.ts` projects every actor box (and the `FOUNTAIN_BOX` of coins) at each film key and the hold, at 1440 and 500, and allows at most 15% overlap between actors and none for coins. Pairs A and B stand beside the pedestal, pair C and the half-size fountain far back; wider layouts need a wider `PORTRAIT_FOV`.
- Do not stand crowd actors with touching bounding circles (`ACTOR_RADIUS` times scale): each at least 0.05 apart; the portrait frame (`PORTRAIT_FOV`) is sized for that spread, and widening it breaks the 500 px framing tests.

### Explore island (code-built, no asset files)

`explore-map-mesh.ts` builds everything once from `exploreMap` (zones, props), the time road and the building positions; nothing is created per frame.

- **Terrain** (`explore-terrain.ts`): a rounded, slightly wobbling landmass (extruded, bevelled, ink hull from `inkShell`) with a beach strip, on a sea plane with two shoreline rings. Each zone is a slab with an ink ring: hills are raised, a lake zone gets a pond hole (its water sits below the island top).
- **Districts** (`explore-district-plan.ts`, pure and seeded by zone id): the kind comes from the id (village, meadow, lake, hills; unknown ids pick one by hash). Villages get houses, meadows tufts, flowers and a farm house, lakes lily pads and shore trees, hills three stepped mounds, pines and rocks; the coast gets trees, rocks and tufts. Props keep off the time road and the buildings' feet (`explore-scatter.ts`); hand-placed `props` from the data join the matching kind.
- **Instancing** (`explore-instances.ts`, `explore-districts-mesh.ts`): one `InstancedMesh` per prop kind plus an ink twin sharing its matrices. Default data: about 830 instances in 98 draw calls, plus about 6 per building. Tier `low` halves the instances and drops the ink twins and hulls (283 instances, 60 draw calls).
- **Landmarks** (`explore-landmarks.ts`): windmill (sails turn with `time`), town hall with clock tower, lighthouse with dock and boat, a peak with a flag; one per zone, drawn 1.35 times life size.
- **Time road** (`explore-road-curve.ts`, `explore-road-mesh.ts`): one ink-edged white ribbon with a dashed centre line winds from the harbour (a pier on the west shore, the oldest project) in a spiral to a flagged hill at the island's centre (the newest). `timeRoadCurve(ponds)` is pure and bends round every pond; the data `roads` are no longer drawn. `explore-road-ends.ts` builds the pier with a boat and the hilltop.
- **Buildings** (`explore-time-road-layout.ts`, `explore-town.ts`, `explore-building*.ts`): `timeRoadLayout(projects, curve)` is pure and orders projects by `started_on`, then the higher `sort` first (the older one in a tie), puts them along the road alternately on the left and right, slides a building on if it would stand closer than `MIN_GAP` to an earlier one, leaves an extra gap at each new year and keeps the last stretch (the climb) free. Each project is a toy building by category slug: game peaked-roof house, web glass storefront with an awning, app small hex-roof kiosk, tool workshop with a chimney; any other slug is a game house. One merged vertex-coloured geometry per kind, shared, with an ink shell and the toon body material. In front stands a signboard on two legs with an ink frame, a category-colour trim and the cover in its own colours (centre-cropped to 16:10); it always faces the camera. `explore-pin-scale.ts` scales each building every frame so the sign is 60 px wide at 1440 and 45 px at 500 at any zoom (the body scales with the square root of that, capped); the pick target is a box round body and sign. A **year post** (`explore-milestone.ts`, canvas year plate, 48 px at 1440, 40 px at 500) stands in the extra gap where each year begins. The open building lifts and its sign shows a yellow halo. Covers load through `explore-texture-cache.ts` and upload one per frame through the late-texture warmer.
- **Narrow declutter** (`explore-sign-lod.ts` and `explore-sign-goal.ts`, used by `explore-set.ts` below 768 px): `declutterSigns` walks the signs newest first (the open card's first) with the year plates as fixed obstacles; a sign keeps its full 45 px board only if it overlaps no kept one by more than 10 % of the smaller, else it shrinks to a chip (0.3), else hides. Bodies are drawn at 0.6 and year plates at 32 px. Wide screens are untouched. `tests/engine/world/sets/explore-pin-scale.test.ts` checks the 500×900 opening shot.
- **Admin pin overrides** (`explore-pin-override.ts`): `explore_map_pins` rows seeded or defaulted from the old ring layout must not pull buildings off the road. A row is an override only when its (u, v) differs from `explorePinUvFromIndex(i)` for the project's index in published order by `sort` (tolerance 2e-6); an untouched row is ignored, a moved one wins (the building stands there and faces the nearest road point). No schema change.
- **Guide** (`explore-cast.ts`): waits at the harbour; when a card opens it walks the road (`walkPhase` legs, about 4 s for the whole road at most) to stand 1.3 short of the nearest road point, then points at the building. Cast in world coordinates; the road is read from `exploreTownRef`, which `exploreTown(snapshot)` fills.
- **List view**: `explore-order.ts` (`newestFirst`) orders the tiles of `src/panels/explore-layer.tsx` by time, newest first, the road read backwards.
- **Camera** (`explore-camera.ts`): opens at zoom 1 with the whole island inside the 10 px frame and the title corner clear at 1440 and 500 (`tests/engine/world/sets/explore-pin-scale.test.ts`). Wide screens look down at 50 degrees, narrow ones at 66 degrees with the same eye distance, and `fitAspect` 1.25 keeps the island's width on portrait screens. Zoom runs 0.6 to 3, enough for one district to fill the screen.
- **Card**: beside its building's sign on wide screens (flips to the left side past 55 % of the width), a compact sheet away from the pin on narrow ones.
- A `model_path` GLB hides the terrain, districts and roads (buildings stay, standing at the code map's heights); a load error leaves the code map visible.

## 6. Quality tiers

| Tier | World |
|---|---|
| `high` / `medium` | Full crowd, ink outline on jellies and road hull, shadows on medium/high, DPR from quality manager |
| `low` | Half crowd (every other `crowd` pose skipped), no outline pass, DPR 1, explore island with half the props and no ink twins |
| No WebGL | Layer never mounts; DOM text, counters and plain mode still work; no characters or 3D subjects |

## 7. Tests (written, not run in Wave 3 workers)

`tests/engine/world/**` (camera, screen-to-ground, world-layer with injectable renderer), `tests/engine/world/sets/*` layout/curve tests, stage cast tests updated for world coordinates.

- Cameras follow design §16: each frames its subject in the centre third at 1440 and 500, see `docs/features/stages/README.md` §6a for the measured rules. Do not leave a model's origin at its centre on the ground (the YRS board was half buried): lift it by its half height.
- Do not size a set so the 500 px view fits it and the 1440 px view inherits that zoom: boards shrank to 60 px. A `CameraShot` may carry `fitAspect`; below that aspect `effectiveFov` widens the vertical fov, so wide screens keep the tight shot (shipped, player use it).
- Do not stand actors closer than their body width (about 0.55 world units at scale 0.65): shipped crew clumped. The shipped crew is scaled to 0.65 so the shelf and boards stay the subject.
- Do not draw a canvas font with an unquoted family that has a digit (`Baloo 2`, `Fraunces Variable`): the whole `font` string is dropped and the old size stays. Quote it.
- Do not place a set's signs on the camera's lane: the timeline signs stand at the road's left edge, and the camera aims ahead of the runner.
- Do not set `fov` or `aspect` on a `PerspectiveCamera` used only to project or pick without calling `updateProjectionMatrix()`: `explorePinScreenPx` and the pick ray used the default 50 degrees, so cards and clicks drifted from the pins.
- Do not make the opening zoom bigger than the island: at zoom 1.3 the corners of the map were off screen. The island needs about 46 world units of width plus its shore; `exploreCameraShot` stands back 1.2 map widths at zoom 1.
- Do not size signs in world units: the same board was 130 px at 500 and 34 px far away at 1440. Scale each building to a screen size from its own depth (`pinScaleAt`).
- Do not stand the signboard on the building's own footprint: it hid the walls and only the roof showed. It stands `SIGN_Z` in front (toward the camera) and the road offset leaves room for it.
- Do not trust a pin row as a position: the seed and remote rows hold the old ring layout and pulled buildings off the road. Only a (u, v) that differs from the ring for that index is an override (`adminPinOverride`).
- Do not space buildings evenly along a spiral road: on the inner side of a bend they overlapped. The layout slides a building on until it clears every earlier one by `MIN_GAP`.
- Do not use fog on the Explore materials: at the camera's distance it washed the whole island to grey; they set `fog: false`.
- Do not build an extruded `Shape` from (x, z) and rotate the mesh: the map came out mirrored against the pins. `groundShape` uses (x, -z) and the geometry is rotated before use.
- Do not leave textures that decode late (Explore covers) to the frame that first shows them: 25 uploads made one 230 ms frame at the Explore entry. `createLateTextureWarmer` uploads one per frame.

## Known gaps

- Entry bundle must not pull `three`; stage views load in a separate chunk after first paint. Prewarm calls `renderer.compile` and `initTexture` on built sets (§15 Q8); use `?frameProbe=1` in dev for transition rAF ms via `window.__frameProbe`.
- Stack tap-to-flip was dropped with the DOM coin buttons; the counter tracks landed coins via `--collected` only (W6 ASK: owner may want flip state on a separate DOM control).
- `press-start-stage.test.tsx` still expects `coin.png` marquee imgs; update when unit tests run.
- Loader CSS may still target `img` for coins; W1 noted retargeting `.ink-coin` in `loader.css` / `press-start.css` / `player.css`.
- No measured frame cost on a mid-range phone; no owner screenshots at 1440 px / 500 px for world sets. Explore island: about 300 draw calls on `high` (the map plus about 6 per building for 31 buildings and one per year post), 29 k triangles in the map; measured by build counts in `tests/engine/world/sets/explore-map-cost.test.ts`, not by GPU time.
- Explore island: at 500 px far signs shrink to chips or hide (see Narrow declutter) and pop back as you zoom or pan; the hills slab is only 0.12 high so the road, which draws at a fixed height, never sinks into it. Buildings are checked to stay on land only for the default map (the curve bends round ponds). The narrow card hides the thumbnail and summary to stay compact.
- Optional explore GLB and map migration are local-only until the owner approves remote apply (D28).