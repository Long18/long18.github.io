# Actors

Status: In progress (render layer built; press-start, Player, Shipped and Stack cast; Timeline and Explore cast; shots await owner review)

Code-built 3D "jelly people" drawn by one `three` canvas over the DOM stages (decision **D34**, design `docs/design/stages-redesign.md` §13). Backgrounds, text, cards, coins and the map stay SVG/DOM; actors only add motion on top and the stage reads correctly without them.

## 1. Pure part

`src/engine/actors/actor-types.ts` (`ActorAction`, `ActorColor`, `ActorPose`, `ActorLayout`, `ACTOR_HEIGHT_PX`), `joint-pose.ts` (`jointPose(action, phase, out?)`), `walk-phase.ts` (`walkPhase`). A stage exports `cast?(t, layout, time, hold?)` on `StageView` (`src/engine/stages/stage-view.ts`) returning poses: `x`/`y` in CSS px of the stage section, `y` at the feet, `scale` 1 = 64 px. `time` is seconds from `performance.now()` (0 under reduced motion) and drives idle and wave cycles that `t` cannot (press-start has `t = 0` all the time); `hold` is the gate hold progress (0 when not held). A cast builds its pose array once in its factory and mutates it, so it allocates nothing per frame; its order is back to front.

`read-layout.ts` `readLayout(rects, origin)` turns anchor rects into an `ActorLayout` relative to the section's top-left (first rect per id wins). `measure-anchors.ts` `measureAnchors(section)` collects `[data-actor-anchor]` rects in a section and calls it. Neither imports `three`.

- Do not measure anchors per frame: it forces layout every frame. Measure on show and on resize.

## 2. Layer

`actor-layer.ts` `createActorLayer(canvas, { tier, makeRenderer? })` returns `{ show(stageId, section), frame(poses), resize(), stop() }`.

| Piece | Rule |
|---|---|
| Canvas | `.actor-canvas` (`src/styles/scene.css`): fixed, same box and z-index as `.stage-host`, after it in the DOM, `aria-hidden`, `pointer-events: none`, transparent |
| Camera | Orthographic, 1 unit = 1 CSS px; `show` aligns the origin with the section's top-left, pose (x, y) maps to world (x, -y) |
| Pixel ratio | `min(devicePixelRatio, 2)`; 1 on tier `low` |
| Resize | `ResizeObserver` on the canvas; the host also re-measures anchors on window resize |
| Pool | `prepare(poses)` (called on show with the stage's first cast) grows the pool and builds prop textures without drawing; `frame(poses)` reuses actors by index, spaces depth by `64 * scale` per actor, grows only when the count grows, hides the surplus; one `JointPose` object is reused |
| Tier `low` | Every second pose flagged `crowd: true` is skipped (press-start crowd, shipped crowd); named actors (runner, spawns, carriers, guide, trio) always stay; no outline |
| Context loss | `webglcontextlost` stops drawing (default prevented); `webglcontextrestored` resumes |
| `stop()` | Disconnects the observer, removes listeners, disposes geometries, materials, textures and the renderer; later `frame` calls do nothing |

Card covers load through `TextureLoader`; a result that arrives after `stop()` is dropped, and a failed load turns the card plain ink.

`makeRenderer` is injectable so `tests/engine/actors/actor-layer.test.ts` runs the pool, context-loss and disposal checks in Node without WebGL.

## 3. Jelly person

`jelly-kit.ts` `createJellyKit(outline)`: shared capsule body, sphere head, capsule arms and legs, sphere eyes (`JELLY` holds the proportions in actor heights), one `MeshToonMaterial` per colour (yellow `#f6cf6b`, blue `#6b8fae`, red `#c64a3a`) on a 3-step `DataTexture` ramp with `NearestFilter`, ink `#14140f` eyes, and an ink `BackSide` outline material (inverted hull) unless tier `low`. `build-jelly-person.ts` `buildJellyPerson(kit)` assembles the groups once per pooled actor. `jelly-person.ts` `applyJointPose(person, joint, pose)` writes only group transforms: position, scale, facing, a 3/4 turn toward the camera (`TURN`), body lift, tilt and squash, head tilt, arm and leg swings.

- Do not draw the actor in pure side view: legs and arms overlap into one peg and the eyes hide. Keep the 3/4 turn.

## 4. Props

`actor-props.ts` `createPropKit()`: `card` is the project cover (`ref` = image URL, `TextureLoader`, sRGB, cropped like `object-fit: cover`) on a rounded ink frame with a hard shadow; `coin` is a paper disc with the skill mark (`ref` = skill name or `simple-icons` slug, resolved by `resolveSkillCoinFace`, drawn to a `CanvasTexture`) in an ink ring. Materials are cached by `ref`. The prop sits on the front hand, above it when the arm is raised (`carry`), below it when lowered (`drop`).

## 5. Wiring

`src/app/actor-canvas.tsx` `ActorCanvas` renders the canvas and `import()`s the layer after the first animation frame, so `three` stays out of the entry chunk. If the layer throws (no WebGL) nothing is drawn and the stage stays as it is. `src/app/stage-host.tsx` measures anchors and calls `layer.show` when the shown stage changes, the window resizes, the shown section's anchor set changes (MutationObserver), the locale changes or `document.fonts.ready` resolves, and each frame calls `layer.frame(view.cast(t, layout, time))` (`t = 1` and `time = 0` under reduced motion); it sets `data-actors="on"` on `.stage-host` while the layer runs; a stage without `cast` gets an empty list.

Dev demo: with `pnpm dev` and `?actors=demo`, `src/app/actors-demo-cast.ts` replaces the cast with three actors cycling through every action (yellow carries a card, blue a coin). It is behind `import.meta.env.DEV`, so the production build drops it.

## Known gaps

- Every stage with actors has a `cast` now; the explore guide's facing is sampled when its card opens, not on later pans.
- The actors chunk does not register with the loader's `late` group: the app has no running loader instance (`createLoadingState` is only used in core tests), so there is nothing to join yet.
- `opacity` is all-or-nothing (`opacity > 0` shows the actor): materials are shared per colour, so there is no per-actor fade.
- Depth is cumulative `64 * scale` in array order, so a long cast pushes late actors far forward; the camera far plane (10000) allows roughly 150 actors at scale 1.
- Card props are not tested in Node (image loading); the coin prop's texture disposal is (`tests/engine/actors/actor-props.test.ts`).
- No measured frame cost on a mid-range phone.
