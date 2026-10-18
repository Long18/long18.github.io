# Stages redesign: implementation plan

Status: Planned

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the WebGL stages with ink-on-paper SVG/DOM stages, a DOM loader in the why.zero rhythm, and one shared look across HUD, panels, plain pages and admin.

**Architecture:** Core (`src/engine/core`) is unchanged except stage 3's tone. Each stage is a React component mounted once into a DOM host; per frame the host only writes CSS custom properties computed by a pure `vars(t)` function per stage, so motion is CSS and tests run in Node without a DOM.

**Tech Stack:** React 19, TypeScript, CSS custom properties, inline SVG, Vitest (`environment: 'node'`, `renderToStaticMarkup`), Playwright for shots.

**Spec:** [stages-redesign.md](stages-redesign.md)

## 1. Global constraints

- Branch `greenfield/reset`. Commit only when the owner asks (`CLAUDE.md` §Git); commit steps below are prepared commands, run on the owner's word.
- No new packages. `three` and `@types/three` are removed in Task 2.
- No new database migrations. New `site_text` rows go in `supabase/seed.sql`, `src/content/snapshot/fixture.ts`, and the generated `en.json` / `vi.json`.
- Every user-facing string exists in English and Vietnamese and comes from `stageCopy(snapshot, locale, stageId)` or `snapshot.siteText`.
- One public component or function per file; no file over 200 lines (`scripts/check-file-length.mjs`).
- Light only. Tokens: border `2px solid var(--color-ink)`, shadow `4px 4px 0 var(--color-ink)`, pressed `1px 1px 0` plus `translate(3px, 3px)`, card radius `16px`, pill radius `999px`.
- Reduced motion: `vars(1)` is applied at once; counters show final values.
- Interface icons: `runeicons-react` (D26); skill marks: `simple-icons` (D25).
- Each stage bead closes only after the owner accepts its 1440 px and 500 px shots.
- Each task updates its feature document in `docs/features/**` and runs `pnpm verify`.

## 2. Review focus

- Content with zero rows (no featured projects, no coins, no experience): the stage renders its scene with a counter at `0` and no empty card. Tests in Tasks 6–9.
- Stage jump (ruler) straight into a stage: `enter()` then `vars(t)` at the target `t` gives the same picture as scrolling there. Test in Task 2.
- Locale switch while a stage is mounted: copy updates without a remount leak (host tears down and rebuilds the stage root). Test in Task 2.
- Phone 500 px: no horizontal scroll, Explore pinch does not scroll the page. Checked in Task 10 shots and Task 13 a11y run.
- Hold released early: the pill drains back to `0` and the gate stays. Test in Task 4.

## 3. Task 1: Ink tokens and shared pieces

**Files:**
- Modify: `src/styles/tokens.css`, `docs/design/design-system/tokens.md`, `DESIGN.md`
- Create: `src/styles/ink.css` (`.ink-card`, `.ink-pill`, `.ink-pill[data-pressed]`, `.ink-label`, `.ink-meter`), `src/components/ink/wobble-filter.tsx` (`WobbleFilter`: one `<svg><filter id="ink-wobble">` with `feTurbulence baseFrequency="0.02" numOctaves="2"` and `feDisplacementMap scale="2"`)
- Test: `tests/styles/ink-tokens.test.ts`

**Interfaces:** Produces CSS variables `--border-ink`, `--shadow-hard`, `--shadow-hard-pressed`, `--radius-card`, `--radius-pill`; classes above; `WobbleFilter` (no props) rendered once by the app shell.

- [ ] Write `ink-tokens.test.ts`: reads `tokens.css` as text and asserts it defines the five variables with the values in §1, and no longer defines `--hud-surface` or `--hud-blur`.
- [ ] Run `pnpm vitest run tests/styles/ink-tokens.test.ts`, expect FAIL.
- [ ] Edit tokens; drop the `--hud-*` dark glass block (HUD CSS that reads them moves in Task 11; until then point those names at paper values inside `ink.css` so nothing breaks).
- [ ] Run the test, expect PASS; run `pnpm verify`.
- [ ] Commit: `git add src/styles/tokens.css src/styles/ink.css src/components/ink tests/styles docs/design DESIGN.md` then `git commit -m "style(design): switch tokens to ink borders and hard shadows"`.

## 4. Task 2: DOM stage host, cutover, decision D33

**Files:**
- Replace: `src/engine/stages/stage-view.ts`, `src/engine/stages/stage-context.ts`, `src/engine/stages/stage-registry.ts`
- Create: `src/engine/stages/dom-stage-host.ts`, `src/app/stage-host.tsx` (replaces `src/app/scene-canvas.tsx`), `src/engine/stages/placeholder-stage.tsx`
- Delete: `src/engine/render/**`, `src/engine/camera/**`, `src/engine/assets/**` (keep `asset-urls.ts` only if a stage still needs it; it is rewritten for `public/art/dontlookup`), every `subjects/` folder and the three-based files in each stage folder, `tests/engine/render/**`, the WebGL stage tests in `tests/engine/stages/**` except `beat-window.test.ts`, `public/models/**`, `public/art/*.jpg|png` outside `dontlookup/`
- Modify: `src/app/boot-app.tsx`, `src/content/stages.ts` (stack `tone: 'light'`), `src/engine/core/segments.ts` (stage `'3'` `sceneTone: 'light'`), `src/panels/explore-layer.tsx` and `src/panels/stage-view-model.ts` (imports that survive), `package.json` (remove `three`, `@types/three`), `tests/architecture.test.ts`, `docs/decisions.md`, `docs/assets/manifest.md`, `docs/features/stages/README.md`, `docs/features/rendering/README.md` (Status: Retired)
- Test: `tests/engine/stages/dom-stage-host.test.ts`

**Interfaces:**
- Produces:

```ts
// stage-view.ts
export type StageVars = Record<`--${string}`, number>;
export type StageContext = {
  snapshot: ContentSnapshot; locale: SnapshotLocale;
  tier: QualityTier; reducedMotion: boolean; narrow: boolean;
  tracker: DisposalTracker; send: (intent: Intent) => void;
};
export type StageView = {
  id: string;
  Component: (props: { ctx: StageContext }) => ReactElement;
  vars: (t: number) => StageVars;          // pure; vars(1) is the end state
  hold?: (p: number) => StageVars;          // pure; merged over vars
  update?: (dt: number) => StageVars | null; // counters; null when idle
};
// dom-stage-host.ts
export function createDomStageHost(el: HTMLElement, views: readonly StageView[], ctx: Omit<StageContext, 'tracker'>):
  { show(stageId: string): void; frame(t: number, hold: number | null, dt: number): void; setLocale(l: SnapshotLocale): void; stop(): void };
export function applyVars(style: Pick<CSSStyleDeclaration, 'setProperty'>, vars: StageVars): void;
```

- `createDomStageHost` makes one `<section class="stage" data-stage={id}>` per view, renders `Component` into it with `createRoot` once, toggles `hidden`, and on `frame` calls `applyVars(root.style, { ...view.vars(t), ...hold })`. `stop` unmounts every root and calls `tracker.release()`.
- `placeholderStage(id)` returns a `StageView` whose component shows `stageCopy(...).title` in `.ink-label`; all six stages start as placeholders.

- [ ] Write `dom-stage-host.test.ts` with a fake style object: `applyVars` writes `--t` as a string number; for the placeholder, `vars(0)` and `vars(1)` differ and `vars(1)` equals `vars(1)` after `vars(0.3)` (no hidden state); jump test: `vars(0.6)` equals the result after calling `vars(0.2)` then `vars(0.6)`; locale test: `createDomStageHost` built on a fake element factory re-renders each root once on `setLocale('vi')` and `stop()` leaves no roots.
- [ ] Extend `tests/architecture.test.ts`: no file under `src/` imports `three` or `three/*`.
- [ ] Run both, expect FAIL.
- [ ] Implement the host, contract, placeholders, `StageHost` component (frame loop with `requestAnimationFrame`, reads `useExperienceStore`, sends `sceneReady` after first `show`), and delete the WebGL path listed above.
- [ ] Add D33 to `docs/decisions.md`: "Stages are SVG/DOM React components driven by CSS variables; three removed; dontlookup art under author permission; supersedes D32, D24, and the WebGL parts of D27", reason "owner rejected the Port 3D look and models". Remove manifest rows for deleted assets; add rows for the eight `public/art/dontlookup/*` files with the permission fields marked pending.
- [ ] Run `pnpm verify`, expect PASS.
- [ ] Commit: `git add -u src tests public package.json pnpm-lock.yaml docs && git add src/engine/stages/dom-stage-host.ts src/app/stage-host.tsx src/engine/stages/placeholder-stage.tsx tests/engine/stages/dom-stage-host.test.ts` then `git commit -m "refactor(engine): replace webgl stages with a dom stage host"`.

## 5. Task 3: Covers as DOM

**Files:** Create `src/engine/stages/covers/cover-layer.tsx` (`CoverLayer`), `src/engine/stages/covers/cover-vars.ts`; modify `src/engine/core/covers/cover-kind.ts` (`shatter.needsOutgoingFrame: false`), `src/app/stage-host.tsx`. Test `tests/engine/stages/cover-vars.test.ts`.

**Interfaces:** `coverVars(kind: CoverKind, t: number): StageVars` producing `--cover-t`, plus `--cover-y` (paper, 100→0→-100 %), `--cover-draw` (shatter, dashoffset 1→0→1), `--cover-r` (tunnel, radius 150→0→150 vmax). Swap points stay `COVER_SPECS[kind].swapAt`.

- [ ] Test: for each kind, `coverVars(kind, 0)` and `coverVars(kind, 1)` leave the cover off screen; at `swapAt` the cover fully covers (`--cover-y` 0, `--cover-draw` 0, `--cover-r` 0).
- [ ] FAIL, implement, PASS, `pnpm verify`, update `docs/features/stages/README.md` §Transitions.
- [ ] Commit `feat(stages): draw stage covers in ink`.

## 6. Task 4: Loader and press-start gate

**Files:** Modify `index.html` (paper backdrop, counter unchanged), `src/hud/hud-loader.tsx`, `src/hud/hud-gate.tsx`; create `src/hud/loader-coins.tsx`, `src/hud/loader-scribble.tsx`, `src/hud/gate-meter.ts`, `src/engine/stages/press-start/press-start-stage.tsx` + `press-start-vars.ts`. Seed `stage.press-start.hold-label` (en "hold to start", vi "giữ để bắt đầu"). Test `tests/hud/gate-meter.test.ts`, `tests/engine/stages/press-start-vars.test.ts`.

**Interfaces:** `coinsShown(progress: number): number` = `Math.min(5, Math.floor(progress / 20))`; `gateFill(holdProgress: number, holding: boolean): number` (0–1, drains when not holding, core already returns the drained value; this clamps and maps). Press-start `vars(t)` drives `--name-in` and `--crew-in` (the three characters).

- [ ] Tests: `coinsShown(0)=0, (19)=0, (20)=1, (100)=5`; `gateFill(0.5,true)=0.5`, `gateFill(1.2,true)=1`, `gateFill(-0.1,false)=0`; press-start `vars(1)` has `--name-in: 1` and `--crew-in: 1`.
- [ ] FAIL, implement (scribble cover uses `stroke-dasharray` on one SVG path through `WobbleFilter`; coins are `<img src="art/dontlookup/coin.png" alt="">` under `BASE_URL`), PASS.
- [ ] Delete the frost cover code left in HUD if any; update `docs/features/loader/README.md` and `docs/features/hud/README.md`.
- [ ] `pnpm verify`, run `node scripts/fidelity-shots.mjs press-start` (Task 13 updates the script; until then take shots with the in-app browser at 1440 and 500), send shots to the owner.
- [ ] Commit `feat(loader): count in coins and open with an ink scribble`.

## 7. Task 5: Stage 1 Player

**Files:** `src/engine/stages/player/player-stage.tsx`, `player-vars.ts`, `player-data.ts`; seed `stage.player.game-label` (en "YRS", vi "NĂM"); delete the old player folder contents. Test `tests/engine/stages/player.test.ts`.

**Interfaces:** `playerData(snapshot): { years: number }` = whole years from the earliest `experience.start_date` to `today` (inject `today: Date` for tests; `0` with no rows). `vars(t)`: `--walk` 0→1 over `[0, 0.6]`, `--card` over `[0.4, 0.8]`, `--bar` over `[0.5, 1]` via `beatWindow`.

- [ ] Tests: `playerData` with starts `2018-03-01`, `2021-01-01`, today `2026-11-24` → `8`; no rows → `0`; `vars(1)` = `{--walk:1,--card:1,--bar:1}`; markup from `renderToStaticMarkup` contains the label from `stageCopy` and `new_yellow.png`.
- [ ] FAIL, implement, PASS, `pnpm verify`, shots to owner, update `docs/features/stages/README.md` §Player.
- [ ] Commit `feat(stages): draw the player stage in ink`.

## 8. Task 6: Stage 2 Shipped

**Files:** `src/engine/stages/shipped/shipped-stage.tsx`, `shipped-vars.ts`; keep `stageDataShipped` in `stage-data.ts` (featured refs, `stage.shipped.card-N-*`); seed `stage.shipped.game-label` (en "SHIPPED", vi "ĐÃ RA MẮT"). Test `tests/engine/stages/shipped.test.ts`.

**Interfaces:** `shippedVars(t, count)`: card `i` lands at `t = (i + 1) / (count + 1)` → `--card-i` 0/1 and `--shipped` = cards landed; `hold(p)` → `--hold: p`.

- [ ] Tests: count 3, `t=0.5` → `--shipped: 1`; `t=1` → `--shipped: 3`; count 0 → `--shipped: 0` and markup has no card; markup shows the three characters.
- [ ] FAIL, implement, PASS, verify, shots, docs §Shipped, commit `feat(stages): draw the shipped stage in ink`.

## 9. Task 7: Stage 3 Stack

**Files:** `src/engine/stages/stack/stack-stage.tsx`, `stack-vars.ts`, `stack-coin.tsx` (button with `coin.png` and the `simple-icons` mark; fallback letters per D25); keep `stageDataStack`; seed `stage.stack.game-label` (en "SKILLS", vi "KỸ NĂNG"). Test `tests/engine/stages/stack.test.ts`.

**Interfaces:** `stackVars(t, count)`: coin `i` drops over `beatWindow(t, i / count * 0.7, i / count * 0.7 + 0.3)` → `--coin-i`; `hold(p)`. Flipped coins: component state, counter `flipped / count`, reset on teardown.

- [ ] Tests: count 4, `stackVars(1,4)` all `--coin-i: 1`; count 0 → no coin buttons; each coin button has an accessible name equal to the skill name.
- [ ] FAIL, implement, PASS, verify, shots, docs §Stack, commit `feat(stages): draw the stack stage in ink`.

## 10. Task 8: Stage 4 Timeline

**Files:** `src/engine/stages/timeline/timeline-stage.tsx`, `timeline-vars.ts`; keep `timelineViewDataFromSnapshot` (rename to `timelineData` if its return type changes); seed `stage.timeline.game-label` (en "YEAR", vi "NĂM"). Test `tests/engine/stages/timeline.test.ts`.

**Interfaces:** `timelineVars(t)`: `--road` = `t` (path `stroke-dashoffset` = `1 - --road` with `pathLength="1"`); `activeYear(years: number[], t): number | null` = year at index `Math.min(n - 1, Math.floor(t * n))`.

- [ ] Tests: years `[2018, 2020, 2024]`: `activeYear(...,0)=2018`, `(0.5)=2020`, `(1)=2024`; empty → `null`.
- [ ] FAIL, implement, PASS, verify, shots, docs §Timeline, commit `feat(stages): draw the timeline stage in ink`.

## 11. Task 9: Stage 5 Explore

**Files:** `src/engine/stages/explore/explore-stage.tsx`, `explore-map.tsx` (hand-drawn SVG map, markers from `stageDataExplore`), `explore-pan.ts` (pure pan/zoom state), `explore-input.ts` (pointer, wheel, pinch, WASD; `touch-action: none` on the map; listeners on the tracker); modify `src/panels/explore-layer.tsx` (List switch unchanged, marker card in yellow tip style). Test `tests/engine/stages/explore-pan.test.ts`.

**Interfaces:** `type Pan = { x: number; y: number; zoom: number; vx: number; vy: number }`; `panStep(p: Pan, dt: number): Pan` (inertia, friction `0.9` per 1/60 s); `zoomAt(p: Pan, factor: number, cx: number, cy: number, min = 0.6, max = 3): Pan` (keeps the point under the cursor fixed); `clampPan(p: Pan, bounds: { w: number; h: number }): Pan`.

- [ ] Tests: `zoomAt` keeps `(cx, cy)` fixed in map space; zoom clamps at `0.6` and `3`; `panStep` with `vx=100` slows below `1` within 2 s; `clampPan` stops the map leaving the frame.
- [ ] FAIL, implement (`cursor_lens.png` as CSS cursor over markers), PASS, verify, shots at 1440 and 500 (pinch on phone), docs §Explore, commit `feat(stages): draw the explore map in ink`.

## 12. Task 10: HUD, panels and contact dialog

**Files:** `src/styles/hud-*.css`, `src/styles/content-layer.css`, `src/styles/explore-layer.css`, `src/panels/**` styles, `src/hud/**` only where a class changes. Test: existing `tests/hud/hud-view.test.ts` and `tests/panels/stage-view.test.ts` stay green.

- [ ] Replace every `--hud-*` use with ink classes; dock, ruler, language, sound, menu become `.ink-pill`/`.ink-card`; tips use `--color-accent` fill with ink border. Remove the temporary `--hud-*` aliases from `ink.css`.
- [ ] `grep -rn -- "--hud-" src` returns nothing; `pnpm verify`; shots of HUD over each stage; update `docs/features/hud/README.md`.
- [ ] Commit `style(hud): move the hud onto paper with ink chrome`.

## 13. Task 11: Plain pages and project pages

**Files:** `src/styles/plain.css`, `works*.css`, `project-page*.css`, `src/styles/project-page/**`, `src/plain/**` markup only where a class changes.

- [ ] Cards and buttons use `.ink-card` / `.ink-pill`; project covers sit in ink frames; no `--hud-*`.
- [ ] `pnpm verify` and `pnpm test:a11y` (watchdog `perl -e 'alarm 360; exec @ARGV' pnpm test:a11y`); shots of `/`, `/projects/`, one project, `/about/` at 1440 and 500.
- [ ] Commit `style(plain): match plain and project pages to the ink look`.

## 14. Task 12: Admin

**Files:** `src/admin/admin-shadcn.css`, `admin-shell.css`, `admin-signin.css`.

- [ ] Map shadcn `--border`, `--radius`, `--ring`, button and card shadows to the ink tokens; keep density switch working. The Story tab preview is data-only and needs no stage code.
- [ ] `pnpm verify`; `node scripts/check-admin-split.mjs` passes; shots of Overview, Projects editor, Story at 1440; update `docs/features/admin/README.md`.
- [ ] Commit `style(admin): map the admin theme to ink tokens`.

## 15. Task 13: Shots script, status and lesson

**Files:** `scripts/fidelity-shots.mjs`, `docs/operations/fidelity.md`, `docs/README.md`, `docs/learning/` (one Vietnamese lesson on driving SVG stages with CSS variables), `docs/design/stages-redesign.md` (Status: Draft).

- [ ] Script takes an optional stage id, jumps to each stage at full local progress, saves 1440×900 and 500×900 PNGs under `evidence/` (never staged); no Port compare.
- [ ] `node scripts/check-docs.mjs` and `pnpm verify` pass; status table says what is built and what is not.
- [ ] Commit `docs(design): record the ink redesign status`.

## 16. Task 14: Ink duotone for project images and Explore thumbnails

Owner feedback 2026-11-24: project covers clash with the ink look; Explore needs thumbnails.

**Files:** Create `src/components/ink/ink-duotone-filter.tsx` (`InkDuotoneFilter`: one SVG `<filter id="ink-duotone">` with `feColorMatrix type="saturate" values="0"` then `feComponentTransfer` mapping dark to `--color-ink` (#14140f) and light to `--color-paper` (#f4f3ef)), rendered once next to `WobbleFilter`; `.ink-photo` class in `src/styles/ink.css` (`filter: url(#ink-duotone) contrast(1.15)`, 2px ink border, `--radius-card`). Modify `src/engine/stages/explore/explore-marker-card.tsx` (cover thumbnail on top of the card, 16:9, `.ink-photo`, `alt=""`), shipped cards (`.ink-photo` on covers). Test `tests/engine/stages/explore.test.tsx` (card markup has the project cover URL and `ink-photo`; project without cover renders no img).

- [ ] Test first (RED), implement, GREEN, `pnpm verify`, shots `explore-card-*`, `shipped-*`, commit `feat(stages): print project covers in ink duotone`.

## 17. Task 15: Shipped players carry the cards

**Files:** `src/engine/stages/shipped/**`, `src/styles/shipped.css`. Each card is carried in by one character (cycle `new_yellow`, `new_blue`, `new_red`): the character walks in from the side under the card over the card's window, sets it on the shelf at its mark, then steps back and cheers (CSS keyframe one-shot driven by `--c` crossing 1). Hold `--hold` makes the crowd lean in. Test: `shippedVars` adds `--walk-N` per card over `[mark - 0.2, mark]`, `vars(1)` all `--walk-N: 1`.

- [ ] RED, GREEN, verify, shots, commit `feat(stages): let the shipped crew carry each card in`.

## 18. Task 16: Stack players feed coins into a pool

**Files:** `src/engine/stages/stack/**`, `src/styles/stack.css`. Replace the falling columns with a pool (an ink-drawn basin SVG) at the bottom; characters walk in from both sides carrying one coin above the head and drop it into the pool along an arc; landed coins pile in the pool in rows. One character per coin cycling the three PNGs; per coin `--carry-N` over its window and `--drop-N` after. Tap still flips a landed coin. Test: `stackVars(1, n)` all `--drop-N: 1`; window order is monotonic.

- [ ] RED, GREEN, verify, shots, commit `feat(stages): carry skill coins into the pool`.

## 19. Task 17: Timeline runner spawns a player per milestone

**Files:** `src/engine/stages/timeline/**`, `src/styles/timeline.css`. A runner character runs along the road with `--road` (position on the path via `offset-path` or the same x mapping as signposts, with a run bob). Each time the runner passes a signpost, a new character pops out of that signpost with a jump keyframe and stays standing there (`--spawn-N` 0→1 at the sign's mark; one-shot jump animation on crossing). Test: `timelineVars(t, years)` gives `--spawn-N: 1` exactly for signs with mark ≤ t; `vars(1)` all spawned.

- [ ] RED, GREEN, verify, shots (mid and end), commit `feat(stages): spawn a player at each timeline milestone`.

## 20. Task 18: Fill the opening screens

**Files:** `src/engine/stages/press-start/**`, `src/engine/stages/player/**`, their CSS. Press-start: a crowd of small characters (the three PNGs at small sizes, deterministic positions) along the baseline, an endless coin strip marquee (`coin.png`) along the bottom like a ticker, idle bobbing (CSS, paused under reduced motion). Player stage: the walker joins a small crowd, coins pop out of the stat card as `--bar` fills. No new text. Test: markup counts (crowd size from config, marquee present); reduced-motion CSS rule present.

- [ ] RED, GREEN, verify, shots, commit `feat(stages): fill the opening with a crowd and coin ticker`.

## 21. Task 19: Keep project images in colour

**Files:** `src/components/ink/ink-duotone-filter.tsx` (delete), `src/app/app-routes.tsx`, `src/plain/plain-page-render.ts`, `src/styles/ink.css` (`.ink-photo`: no filter; 2px ink border, `--radius-card`, `--shadow-hard`, paper background), docs. Test: prerendered HTML has no `ink-duotone`; `.ink-photo` rule has no `filter`.

- [ ] RED, GREEN, verify, shots `explore-card-*`, `plain-project-*`, commit `style(stages): keep project images in colour`.

## 22. Task 20: Actor poses and cast contract (pure)

**Files:** `src/engine/actors/actor-types.ts` (`ActorAction`, `ActorPose = { id; color: 'yellow'|'blue'|'red'; x; y; scale; facing: 1|-1; action; phase; prop?: { kind: 'card'|'coin'; ref: string } ; opacity }`, `ActorLayout = Record<string, { x: number; y: number; w: number; h: number }>`), `src/engine/actors/joint-pose.ts` (`jointPose(action, phase): JointPose` with body bob, head tilt, arm and leg angles), `src/engine/stages/stage-view.ts` (optional `cast?(t, layout): readonly ActorPose[]`). No `three` here. Tests `tests/engine/actors/joint-pose.test.ts`: every action at phase 0 and 1 is finite; `walk` legs swing opposite; `carry` arms above head; `jump` lift peaks mid-phase; deterministic.

- [ ] RED, GREEN, verify, commit `feat(actors): define actor poses and the cast contract`.

## 23. Task 21: Actors render layer

**Files:** `src/engine/actors/actor-layer.ts` (`createActorLayer(canvas, opts): { show(stageId, root): void; frame(poses): void; resize(): void; stop(): void }`), `jelly-person.ts` (shared geometries + toon/outline materials, `applyJointPose`), `actor-props.ts` (card and coin props, texture cache), `src/app/actor-canvas.tsx` (lazy `import()` after first paint), host wiring in `src/app/stage-host.tsx` (read anchors on show/resize, call `cast` each frame), `package.json` (`three` back), `tests/architecture.test.ts` (`three` only under `src/engine/actors/**`), `docs/decisions.md` D34, docs. Tests: anchor reading is pure (`readLayout` from rect list); pool reuse (frame with N then M poses creates no new actor when M ≤ N); `stop` disposes everything (spy counts).

- [ ] RED, GREEN, verify, shot of a test cast (three actors, each action) at 1440, commit `feat(actors): draw jelly people over the stages`.

## 24. Task 22: Cast for press-start and Player

Replace the PNG trio, crowd and walker/mates with `cast`: press-start crowd idles and waves, trio in front, one points at the hold pill; Player walker walks to the YRS card, the group cheers as `--bar` fills. Remove the PNG markup and CSS they replace. Tests on `cast(t, layout)` (counts, end poses). Shots 1440/500. Commit `feat(stages): cast the opening with jelly people`.

## 25. Task 23: Cast for Shipped and Stack

Shipped: carriers `carry` a `card` prop to each slot anchor, `drop` at the mark, `cheer`, then join the crowd; hold makes the crowd `lean`. Stack: carriers `carry` a `coin` prop to the pool anchor and `drop` it; tapped coins make the nearest actor `jump`. Remove the PNG carrier/walker markup and CSS. Tests on `cast`. Shots. Commit `feat(stages): cast shipped and stack with jelly people`.

## 26. Task 24: Cast for Timeline and Explore

Timeline: a runner `run`s along the road anchors; at each sign a new actor `jump`s out and stays `idle`/`wave`s. Explore: one guide actor stands beside the open marker card and `point`s at it, `idle` otherwise. Remove the PNG runner/spawn markup. Tests on `cast`. Shots. Commit `feat(stages): cast timeline and explore with jelly people`.

## 27. Wave 3: 3D world (Cursor CLI workers)

Owner rule 2026-11-25: Cursor CLI workers implement after the plan is approved; tests run only after the owner confirms. Workers run `pnpm typecheck` and `pnpm lint` only, and do not commit. One bead each; no two workers in flight share a file.

| Wave | Bead | Scope (files) | Depends |
|---|---|---|---|
| A | W1 Own coin | `src/components/ink/ink-coin.tsx` (SVG), replace `coin.png` in loader, ticker, pop coins, stack DOM; `src/engine/world/props/coin-mesh.ts` (pure geometry params) | — |
| A | W2 Loader | `src/engine/core/loading/**`, `src/engine/core/experience.ts` (real progress source, repeat-visit fast path via injected flag), `src/hud/hud-loader.tsx` | — |
| A | W3 Timeline fixes | `src/content/stages.ts`, `src/engine/core/segments.ts` (timeline length 150, auto gate), `src/panels/timeline-current-rows.ts`, timeline vars (first milestone active at t=0) | — |
| B | W4 World foundation | `src/engine/world/**` (scene, perspective camera, ground, fog, outline, `cameraPath`), move actors under it with world-space `cast`, `src/app/actor-canvas.tsx` → world canvas, stage-host wiring, architecture test, D35 | A done |
| C | W5 Press-start + Player sets | `src/engine/world/sets/{press-start,player}/**`, their casts, strip drawn subjects from DOM stages | W4 |
| C | W6 Shipped + Stack sets | `src/engine/world/sets/{shipped,stack}/**`, casts, DOM strip | W4 |
| C | W7 Timeline set | `src/engine/world/sets/timeline/**`, cast, camera follow | W4 |
| C | W8 Map data | migration (local), schema, snapshot, `src/admin/explore-map/**` editor (2D top view, drag pins, zones), optional GLB upload to Storage | — (owner approves migration) |
| D | W9 Explore world map | `src/engine/world/sets/explore/**` (code-built map from data, GLB swap, pins with thumbnails, pan/zoom), full-screen layout, richer DOM info card | W4, W8 |
| E | W10 Docs | decisions D35, feature docs, status table, lesson update | all |

Each brief lists exact files, the rulings above, and the owner's seven points it answers.

## 28. Wave 4: experience pass (Cursor CLI workers)

Owner 2026-11-25: redo the 3D stages to why.zero's experience standard (spec §15), then prepare testing. Same worker rules as Wave 3.

| Order | Bead | Scope |
|---|---|---|
| 1 | U1 Scroll and holds | Running core (`src/engine/core/experience.ts` and what it uses): Q1 first-line scroll hold, Q6 feel and ×0.7 narrow lengths, Q7 hold hysteresis, cancel fade and 500 ms resume |
| 1 | U2 World channels | `src/engine/world/**`, `src/app/stage-host.tsx`: Q4 pointer rig on the camera with falloff, Q5 smoothed scroll speed passed to sets and casts, Q8 prewarm the next stage's set |
| 2 | U3 Press-start + Player pass | Q1–Q3, Q5, Q10, Q11 on both sets, casts, cameras, text windows |
| 2 | U4 Shipped + Stack pass | same rules |
| 2 | U5 Timeline + Explore pass | same rules plus Q9 and Q12 |
| 3 | U6 Test prep | `tests/e2e` smoke + a11y spec (restores bead `4cv`), `scripts/fidelity-shots.mjs` for the 3D stages, a manual checklist in `docs/operations/fidelity.md` mapping Q1–Q12 to checks |

## Known gaps

- Manifest permission fields for `public/art/dontlookup/**` stay pending until the owner sends author, date, scope and credit.
- Marsipan replaces Baloo 2 only after the owner buys the licence.
- `pay.jpg` has no slot; Task 13 deletes it and its manifest row if none appears.
- Remote seed rows for the new `site_text` keys need the owner's remote seed run.
