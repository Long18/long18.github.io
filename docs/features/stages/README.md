# Stages

Status: In progress (DOM stage host built; press-start, player, shipped and stack are drawn, the rest are placeholders)

`StageHost` (`src/app/stage-host.tsx`) mounts the DOM stage host and drives it from the experience store every animation frame. Decision **D33** replaced the WebGL stages: a stage is an SVG/DOM React component driven by CSS variables, and `three` is gone. Design: `docs/design/stages-redesign.md` §7.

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

`stage-data.ts` resolves snapshot rows per stage: `stageDataShipped`, `stageDataStack`, `stageDataExplore`. Their types live in each stage folder: `shipped/shipped-data.ts`, `stack/stack-data.ts`, `explore/explore-data.ts`. Timeline reads its own rows through `timeline/timeline-snapshot-data.ts` (`timelineData`). `stack/skill-icons.ts` resolves a skill's `simple-icons` mark (D25). `explore/explore-map-events.ts` carries the window events the explore panel listens to.

## 6. Source folders

| Area | Path |
|---|---|
| Contract | `src/engine/stages/stage-view.ts`, `stage-context.ts` |
| Host | `src/engine/stages/dom-stage-host.ts`, `src/app/stage-host.tsx`, `src/app/stage-for.ts`, `src/styles/scene.css` |
| Registry and placeholders | `src/engine/stages/stage-registry.ts`, `placeholder-stage.tsx` |
| Stage text panels | `src/panels/**` |
| Tests | `tests/engine/stages/dom-stage-host.test.ts`, `tests/app/stage-for.test.ts`, `beat-window.test.ts`, `stack-coin-face.test.ts`, `player.test.ts`, `shipped.test.ts`, `timeline.test.ts` |

## 7. Covers

`CoverLayer` (`src/engine/stages/covers/cover-layer.tsx`, mounted in `src/app/stage-host.tsx`) is one `.cover-layer` element above the stage host. Each frame it reads `snapshot.handover`, sets `data-cover` when the kind changes, hides itself when there is no handover, and writes `coverVars(kind, t)` (`cover-vars.ts`) with `applyVars`. Variables: `--cover-t` always, then `--cover-y` (paper, 100 to 0 to -100 %), `--cover-draw` (shatter, dashoffset 1 to 0 to 1 on one `pathLength="1"` path through `url(#ink-wobble)`), `--cover-r` (tunnel iris radius, 150 to 0 to 150 vmax). `cut` has no progress variable; core hands it over at once, so `cutFires(prevIndex, nextIndex)` (`cut-fires.ts`) fires when `coverLeaving` (`cover-kind.ts`, shared with core) gives `cut` for the stage being left, and `CoverLayer` sets `data-play` on `.cover-cut` for a one-shot 150 ms ink frame line (skipped under reduced motion). Values are 0 (fully covering) at `COVER_SPECS[kind].swapAt`. `shatter.needsOutgoingFrame` is `false` because there is no frame capture any more. Under reduced motion core hands over as `cut` and the layer is `display: none`.

## 8. Player

`player/player-stage.tsx` draws stage 1: the yellow character (`new_yellow.png`) walks in, a `.ink-card` stat card slides up with the `stage.player.game-label` text, a years counter and an `.ink-meter` bar. `player-data.ts` `playerData(snapshot, today)` gives whole years from the earliest `experience.started_on` (0 with no rows); the component sets it as `--years`. `player-vars.ts` writes `--walk` (0 to 0.6), `--card` (0.4 to 0.8) and `--bar` (0.5 to 1) with `beatWindow`; `src/styles/player.css` shows the counter as a CSS counter of `--years * --bar`, so `vars(1)` is the final number. Headline and body stay in the panels.

## 9. Shipped

`shipped/shipped-stage.tsx` draws stage 2: the `featured` project refs (`stageDataShipped`) resolve to snapshot projects; each is an `.ink-card` on a shelf line showing `cover` (else `hero`) `asset_path`, or the project headline when it has no image. The three characters stand below and lean in with `--hold` (`hold(p)` returns `{ '--hold': p }`; the HUD pill stays the only gate control). A `.ink-pill` counter shows `stage.shipped.game-label` and a CSS counter of `--shipped`. `shipped-vars.ts` `shippedVars(t, count)`: card `i` lands once `t > (i + 1) / (count + 1)`, writing `--card-i` 0/1 and `--shipped` (cards landed); `shippedStage(snapshot)` is a factory: `stageViews(snapshot)` (`stage-registry.ts`) builds views from the snapshot, and the count from `shippedProjects(snapshot)` (`shipped-projects.ts`) is closed over by `vars`, so no module state exists. Later data-dependent stages follow this pattern. Each card sets inline `--c: var(--card-N)` and one CSS rule in `src/styles/shipped.css` uses `--c`; the shelf wraps. Headline and card copy stay in the panels.

## 10. Stack

`stack/stack-stage.tsx` draws stage 3: `stackStage(snapshot)` (same factory pattern as shipped) closes over the coin count from `stageDataStack`; `hold(p)` returns `{ '--hold': p }` (columns lift a few pixels). Coins sit in three columns by group (engine, language, tool); each is a `stack/stack-coin.tsx` button showing `coin.png` with the `simple-icons` mark filled in ink (`resolveSkillCoinFace`, letters fallback, D25; `coin3d.png` is unused). Flipping shows the skill name in an `.ink-pill` tag on the coin; `stack-flip.ts` holds the pure `toggleFlip` / `flippedCount` and sets inline `--c: var(--coin-N)`; one rule in `src/styles/stack.css` drops it. `stack-vars.ts` `stackVars(t, count)`: coin `i` drops over `beatWindow(t, i / count * 0.7, i / count * 0.7 + 0.3)` into `--coin-i`. A tap flips the coin (it shows the skill name) and the `.ink-pill` counter reads `stage.stack.game-label` plus `flipped / count`; both are React state inside the component, reset when it unmounts. The host is `aria-hidden`, so coin buttons are `tabIndex={-1}` pointer-only toys with the skill name as `aria-label` and the counter is decorative; keyboard users get the same skills on the plain page.

## 11. Timeline

`timeline/timeline-stage.tsx` draws stage 4: `timelineStage(snapshot)` (same factory pattern) closes over the years from `timelineData` (`timeline-snapshot-data.ts`): the distinct start years of `experience` and `education` rows, ascending, each with its milestone lines (`company · role`, `school · degree`). One SVG path (`pathLength="1"`, through `url(#ink-wobble)`, dropped on tier `low` via `data-tier`) is drawn by `stroke-dashoffset: calc(1 - var(--road))`. Each year is a `.timeline__sign` pill with inline `--i` and a stem; `timeline-vars.ts` `timelineVars(t, years)` writes `--road` (= `t`), `--active` (signpost index, `activeYear` picks the year at `min(n - 1, floor(t * n))`) and `--year` (the year number for the CSS counter in the `.ink-pill` meter, `stage.timeline.game-label`). `src/styles/timeline.css` turns signposts on up to `--active` and shows only the yellow `.timeline__tip` whose `--i` equals `--active`, with `clamp`/`max` math, so React never re-renders per frame. With no rows the road still draws, with no signposts, tips or meter.

## Known gaps

- One of six stages is a placeholder (explore): no drawing yet.
- Timeline signposts sit on a fixed row, not on the wavy road; many years (about 8+) would crowd a 500 px width.
- The stage host is `aria-hidden`; the plain pages carry the same content. An interactive stage (explore) must revisit this.
- Shipped with 4+ cards wraps onto more rows; no screenshot of that case yet.
- Covers are minimal: `shatter` is one zigzag scribble with a hard stroke (draws in to 0.3, then erases); the `cut` line is a plain 2 px frame flash. No screenshots yet.
- Stack columns follow `group`, so the seed splits 2 / 5 / 5 (engine / language / tool), not evenly. All 12 seed skills have a `simple-icons` mark; any new skill without one falls back to two letters.
- Stack coins are not keyboard reachable by design (aria-hidden host); more than about 12 coins per column is untested.
