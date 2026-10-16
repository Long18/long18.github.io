# Stages

Status: In progress (DOM stage host built; all six stages are drawn; screenshots await owner review)

`StageHost` (`src/app/stage-host.tsx`) mounts the DOM stage host and drives it from the experience store every animation frame. Decision **D33** replaced the WebGL stages: a stage is an SVG/DOM React component driven by CSS variables, and `three` is gone from the stages (D34 brings it back only for the actors layer, see `docs/features/actors/README.md`). Design: `docs/design/stages-redesign.md` §7.

## 1. Stage view contract

`StageView` in `src/engine/stages/stage-view.ts`:

| Field | Role |
|---|---|
| `id` | Stage id (`press-start`, `player`, `shipped`, `stack`, `timeline`, `explore`) |
| `Component({ ctx })` | Rendered once into the stage's section; re-rendered only on a locale change |
| `vars(t)` | Pure: CSS custom properties for local progress `t`; `vars(1)` is the end state |
| `hold(p)` (optional) | Pure: merged over `vars` while the gate is held |
| `update(dt)` (optional) | Counters; returns vars, or `null` when idle |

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

## 8. Player

`player/player-stage.tsx` draws stage 1: the jelly walker (actors layer) walks in, a `.ink-card` stat card slides up with the `stage.player.game-label` text, a years counter and an `.ink-meter` bar. `player-data.ts` `playerData(snapshot, today)` gives whole years from the earliest `experience.started_on` (0 with no rows); the component sets it as `--years`. `player-vars.ts` writes `--walk` (0 to 0.6), `--card` (0.4 to 0.8) and `--bar` (0.5 to 1) with `beatWindow`; `src/styles/player.css` shows the counter as a CSS counter of `--years * --bar`, so `vars(1)` is the final number. Headline and body stay in the panels. `player-cast.ts` `createPlayerCast()` is the stage's `cast`: the `card` anchor is a `.player__slot` wrapper (no transform, so the position stays steady while the card slides); the yellow walker walks from off-screen left to beside the card over `t` 0 to 0.6 (`walkPhase(distance / scale)` for the legs), then idles; two smaller mates (`MATES`: colour and `lag`) arrive `lag` times slower and `cheer` once `t > 0.8`; one fixed pose array. `player-group.ts` holds `MATES` and `POP_COINS` (threshold `at` and landing `dx`); `playerVars` also writes `--pop0..N`, each 0 or 1 once `--bar` passes its threshold, and `.player__coin` hops out from behind the card on a transition keyed on it (no transition under reduced motion).

### Press-start fill

`press-start/press-start-crowd.ts` holds `CROWD` (colour, `sm`/`md` size, side; listed outward), `CROWD_SCALE` and `TICKER_COINS`. `press-start-cast.ts` `createPressStartCast()` is the stage's `cast`: the crowd (back) idles and waves on staggered `time` offsets, the trio (yellow, blue, red, scale 2, 1.4 under 640 px) stands in front centre and red `point`s toward the `pill` anchor. Anchors: `baseline` (`.press-start__row`, whose border is the ground line; it reserves height only while `.stage-host[data-actors]` is set) and `pill` (`.press-start__pill-anchor`, a fixed box with the hold pill's position). Without anchors the cast is empty. The crowd clips at the frame. `.press-start__ticker` is a fixed, `aria-hidden` strip of two identical coin strips sliding by one strip width (CSS only), sitting between the hold pill and the keys line. Bob and ticker loops are CSS keyframes and stop under `prefers-reduced-motion`.

## 9. Shipped

`shipped/shipped-stage.tsx` draws stage 2: the `featured` project refs (`stageDataShipped`) resolve to snapshot projects; each is an `.ink-card` on a shelf line showing `projectCoverSrc(p)` (`src/engine/stages/project-cover-src.ts`: `cover`, else `hero`, `asset_path`) as an `.ink-photo`, or the project headline when it has no image. The three characters stand below and lean in with `--hold` (`hold(p)` returns `{ '--hold': p }`; the HUD pill stays the only gate control). A `.ink-pill` counter shows `stage.shipped.game-label` and a CSS counter of `--shipped`. `shipped-vars.ts` `shippedVars(t, count)`: card `i` lands once `t > (i + 1) / (count + 1)`, writing `--card-i` 0/1 and `--shipped` (cards landed); `shippedStage(snapshot)` is a factory: `stageViews(snapshot)` (`stage-registry.ts`) builds views from the snapshot, and the count from `shippedProjects(snapshot)` (`shipped-projects.ts`) is closed over by `vars`, so no module state exists. Later data-dependent stages follow this pattern. `shippedVars` also writes `--walk-i` over `[mark - 0.2, mark]`; the pure `shippedMark(i, count)` gives the mark. The slot sets inline `--c`, so `.shipped__card` stays empty (opacity `--c`) until the carrier hands the cover over. The carriers and the crowd are actors (D34): `shipped-cast.ts` `createShippedCast(covers)` returns the stage's `cast(t, layout, time, hold)`: one carrier per card (yellow, blue, red cycling) `carry`s a `card` prop (`ref` = `projectCoverSrc`, no prop without a cover) from the left edge of the `field` anchor to its `slot-i` anchor over the walk window, `drop`s at the mark, `cheer`s, then walks to its place in one evenly spaced row (carriers either side of the three crowd actors, no clamping, so spots never coincide) inside the `crowd` anchor and idles (post-mark steps share `min(1 - mark, 0.16)` of `t`, so `t = 1` ends idle); three crowd actors (`crowd-*`) idle and `lean` with `phase = hold` while the gate is held (`cast` takes `hold`, 0 when not held; `StageView.cast` and `StageHost` pass it). Anchors: `field` (the stage root, its width bounds the actors), `slot-i`, `crowd` (an empty `.shipped__crew` row that is the free area for the actors: it leaves the text panel's width clear on the right at 700 px and up, and `.shipped` gets bottom padding below 700 px for the panel). One fixed pose array; scale from the slot width. `.shipped` no longer clips horizontally; no keyframes, timers or per-frame JS in CSS. Headline and card copy stay in the panels.

## 10. Stack

`stack/stack-stage.tsx` draws stage 3: `stackStage(snapshot)` (same factory pattern as shipped) closes over the coin count from `stageDataStack`; `hold(p)` returns `{ '--hold': p }` (the yard lifts a few pixels). `StackBoard` renders a `.stack__yard` holding one `stack/stack-walker.tsx` per coin and a `stack/stack-pool.tsx` (an ink-drawn basin SVG through `url(#ink-wobble)`) at the bottom centre, with every `stack/stack-coin.tsx` button inside it. Carriers are actors (D34), not PNGs: `stack-cast.ts` `createStackCast(coins)` returns the stage's `cast`: one carrier per coin (yellow, blue, red cycling) `carry`s a `coin` prop (`ref` = skill name) from the right (yard 700 px and wider) or alternating sides (`coinSlot` side, narrower) to one spot at the pool edge over the last 60% of the coin's carry window (so same-side neighbours stay 40 px apart), and hides (`opacity` 0) the moment the DOM coin's `--drop` arc starts; the DOM coin arcs into the pool as before. Anchors: `field`, `yard` (bounds, feet), `pool`. `stack-vars.ts` `coinWindows(t, i, count)` is the shared window: coin `i` starts at `i / count * 0.6`; `stackVars` writes `--carry-i` (walk over 0.25), `--drop-i` (arc over the next 0.1) and `--gave-i` (0/1 once it leaves the hands). The arc uses the individual `translate` / `scale` CSS properties with no transition so the scrub follows exactly; only the coin flip transitions. Landed coins show `coin.png` with the `simple-icons` mark filled in ink (`resolveSkillCoinFace`, letters fallback, D25). A tap flips a coin (it shows the skill name in an `.ink-pill` tag) and the `.ink-pill` counter reads `stage.stack.game-label` plus `flipped / count`; `stack-flip.ts` holds the pure `toggleFlip` / `flippedCount`. State is React state inside the component, reset when it unmounts. The host is `aria-hidden`, so coin buttons are `tabIndex={-1}` pointer-only toys with the skill name as `aria-label` and the counter is decorative; keyboard users get the same skills on the plain page. Overflow is clipped on `.stack` only (walkers enter from off-screen); on narrow screens `.stack` gets bottom padding so the pool sits above the text panel.

- Do not put a transition on `translate` / `rotate` of coins: the scrub lags behind the scroll.

## 11. Timeline

`timeline/timeline-stage.tsx` draws stage 4: `timelineStage(snapshot)` (same factory pattern) closes over the years from `timelineData` (`timeline-snapshot-data.ts`): the distinct start years of `experience` and `education` rows, ascending, each with its milestone lines (`company · role`, `school · degree`). One SVG path (`pathLength="1"`, through `url(#ink-wobble)`, dropped on tier `low` via `data-tier`) is a sine road (`timeline-road.ts` `ROAD_PATH`, y = 75 + 15 sin(2 pi x) on 120 units) revealed left to right by a `clip-path` on the svg from `--road` (not by dash length: a non-scaling stroke made the drawn length depend on the track width, so the road outran the scroll). Signpost `i` stands at x `signMark(i, n) = (i + 0.5) / n`, the same x the runner reaches at `--road = mark`. Each year is a `.timeline__sign` pill with inline `--i` and a stem; `timeline-vars.ts` `timelineVars(t, years)` writes `--road` (= `t`), `--active` (signpost index: the last sign whose mark is <= `t`, never below 0; `activeYear` picks that year, so tip and meter follow the runner), `--year` (the year number for the CSS counter in the `.ink-pill` meter, `stage.timeline.game-label`) and `--spawn-N` (1 exactly when `t >= signMark(N, n)`, so `vars(1)` spawns all). The characters are jelly people from `timeline/timeline-cast.ts` `createTimelineCast(n)`, anchored to the `track` element (`data-actor-anchor="track"`): a yellow runner `run`s at x = track x + `t` × width with legs from `walkPhase` on distance, and idles at `t = 0` and `t = 1`; at each sign mark a new actor (blue, red, yellow, ...) appears 44 px left of the sign, `jump`s, `wave`s once, then idles (windows shrink so `t = 1` is idle; they stand clear of the year pill). Feet y = track y + `roadY(x01)` × track height: `timeline-road.ts` `roadY` is the one copy of the sine, used by the cast and by each sign's inline `--ground` (CSS `--feet` = `--ground` × 13 rem for the stem), so there is no second formula. The track keeps 2.25 rem side margins so end actors stay inside. `src/styles/timeline.css` shows only the yellow `.timeline__tip` whose `--i` equals `--active`, with `clamp`/`max` math, so React never re-renders per frame. The left experience list highlights the rows starting in the active sign's year (`src/panels/timeline-current-rows.ts` `timelineCurrentRows`, same `activeYear` rule; an education-only year falls back to the latest earlier row year), so list, tip and meter agree. With no rows the road still draws, with no signposts, tips or meter.

## 12. Explore

`explore/explore-stage.tsx` draws stage 5 (D27 controls, D33 drawing): `exploreStage()` holds one `Pan` (`explore-pan.ts`: `{ x, y, zoom, vx, vy }`, screen point = offset + zoom × map point) and the frame size for its lifetime, shared by the component and `update`. `update(dt)` steps the fling with `panStep` (friction 0.9 per 1/60 s, stops under 0.5 px/s) and `clampPan` only while moving, both writing in place through their `out` argument, then returns the same `{ --x, --y, --zoom }` object every frame, so the frame loop allocates nothing; `vars(t)` returns `--t` plus the rest pan, and `update` overwrites the pan keys every frame. `zoomAt(p, factor, cx, cy, 0.6, 3)` keeps the map point under (cx, cy) fixed. `clampPan(p, { w, h })` treats the map as frame-sized at zoom 1: zoomed in it must cover the frame, zoomed out it must stay inside it, and velocity dies on a clamped axis.

`explore-map.tsx` renders a framed `.ink-card` window (right column on wide screens, full width on phones) with `explore-map-art.tsx` (original line art on a 1600 × 1000 sheet: river, three roads, blocks, trees, through `url(#ink-wobble)`, dropped on tier `low`) and one numbered marker per published project (`stageDataExplore`), placed by `explore-marker-spot.ts` `markerSpot(i, n)`: rows top to bottom, golden-ratio columns, spanning 88 % of the window visible at `START_ZOOM` (1.3, also exported there), so no pin starts half outside the frame; no randomness. Markers fade in with `--t`. A tap opens `explore-marker-card.tsx`, a yellow tip (`--color-accent`, ink border, hard shadow) centred on the marker and clamped to the frame's width: below a marker in the upper half of the frame, above one in the lower half (`data-low`, anchored by `bottom`), so it never covers the pin or leaves the frame. The card sits in frame space, not in the zoomed world: CSS places it from offset + zoom × spot from `--x`, `--y`, `--zoom` and its own `--sx`, `--sy`, and `clamp()` keeps it inside the frame, so it follows a pan without scaling. Markers keep their size at any zoom (`scale: calc(1 / var(--zoom))`); `cursor_lens.png` is the cursor over markers and the card. Tapping the card sends `emitExploreOpen`; tapping the map closes it. The card shows the project cover on top as a 16:9 `.ink-photo` thumbnail (`projectCoverSrc`; no image, no thumbnail). Zero projects draw the map with no markers. `explore/explore-cast.ts` `createExploreCast()` casts one red guide at the bottom-left of the frame (`data-actor-anchor="frame"`); it idles, and while a card is open (the card carries `data-actor-anchor="card"` and exists only then) it faces the card and `point`s with a profile `turn`. `StageHost` re-measures when the anchor set changes through a `MutationObserver` on the shown section (childList and `data-actor-anchor` attribute only), created per shown stage and disconnected on stage change and stop. The card anchor is sampled when it opens; a later pan moves the card but the guide keeps its facing.

`.ink-photo` (`src/styles/ink.css`) frames a project image in its own colours: paper background (transparent PNGs show paper), 2px ink border, card radius, `--shadow-hard`, `object-fit: cover`; no colour filter (the owner rejected the duotone).

`explore-input.ts` `attachExploreInput(frame, pan, bounds, reducedMotion)` is attached in an effect and detached on unmount: drag (a press becomes a drag after 4 px, so marker taps still click; the click after a drag is swallowed) with a fling on release within 80 ms of the last move (none under reduced motion; a move with no buttons pressed drops the stale pointer), two-pointer pinch zoom around the midpoint, wheel zoom around the cursor (trackpad pinch arrives as ctrl+wheel). `touch-action: none` and `pointer-events: auto` are set on the frame only. Wheel and touch events stop at the frame, so the story scroll on `window` does not move while the pointer is on the map; outside the frame the page still scrolls. WASD and ArrowLeft/ArrowRight fling the map from `window` while the stage is shown (a fixed 60 px step with no velocity under reduced motion); the ResizeObserver re-clamps the pan on every resize; ArrowUp/ArrowDown keep scrolling the story.

The host is `aria-hidden`, so markers and the card are `tabIndex={-1}` pointer targets. Keyboard and screen-reader users use the List switch in `src/panels/explore-layer.tsx` (outside the host), whose grid cards now use the same yellow tip style.

- Do not capture the pointer on press: the click then lands on the frame, not the marker, and taps stop opening cards.
- Do not let the map's wheel or touch events reach `window`: the story scrolls away while the visitor pans.

## 13. Actors

Actors (D34) are drawn by a separate `three` canvas over the stage host; see `docs/features/actors/README.md`. A stage takes part by exporting `cast?(t, layout, time)` on `StageView` and marking DOM anchors with `data-actor-anchor="id"`; `StageHost` reads the anchors on show and resize and calls `cast(t, layout, time)` each frame once the layer is ready. Press-start and Player cast; the other stages still use their PNG characters. Without WebGL the opening shows the name, role, ground line, coin ticker and the stat card with no characters.

- Do not feed `walkPhase` an unscaled distance for a scaled actor: the legs skate.
- Do not allocate a pose per frame: pass one `out` object to `jointPose`.

## Known gaps

- Content question for the owner: the Timeline subtitle reads "2021 to today" (`stage.timeline.subtitle`) while the first sign on the road is 2018 (education). Copy unchanged until the owner decides.
- The press-start ticker sits at a fixed distance above the HUD keys line; on very short screens it can touch the hold pill.
- 32 markers fill a 500 px frame: the seed's 32 published projects crowd the phone map at rest.
- Explore markers are numbered pins, not category icons; the map art does not place markers on particular blocks.
- Explore keeps its pan and zoom while the visitor is on other stages; there is no reset control.
- Explore has no on-screen joystick or zoom buttons (D27 names a joystick); on phones only drag and pinch move it.
- Timeline: `roadY` is a formula copy of `ROAD_PATH`'s sine (change them together); the track height is 13 rem in `timeline.css` and the cast reads the measured height; over about 10 years the 40 px spacing of spawns breaks at 500 px.
- The stage host is `aria-hidden`; the plain pages and the explore List switch carry the same content.
- Tapping a Stack coin does not make the nearest actor `jump`: the stage host does not pass taps to `cast`. Without the actors layer (no WebGL) Shipped and Stack show no carriers; the cards and coins still appear.
- Shipped with 4+ cards wraps onto more rows; no screenshot of that case yet.
- Covers are minimal: `shatter` is one zigzag scribble with a hard stroke (draws in to 0.3, then erases); the `cut` line is a plain 2 px frame flash. No screenshots yet.
- Stack coins pile in rows of six by index, not by `group`; more than about 18 coins rise above the basin rim. Not-yet-dropped coins are invisible but still catch taps at their start position. All 12 seed skills have a `simple-icons` mark; any new skill without one falls back to two letters.
- Stack coins are not keyboard reachable by design (aria-hidden host).
