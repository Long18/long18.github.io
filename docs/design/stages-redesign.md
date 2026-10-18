# Stages redesign: ink on paper, SVG/DOM

Status: Draft

The owner rejected the Port-based stages and the 3D models they use. The experience keeps its scroll, its stage order and its why.zero-style loading rhythm. It takes the look and the small game details of dontlookup.app, and it uses dontlookup art under the author's permission. Every surface (experience, HUD, panels, plain pages, project pages, admin) moves to the same visual language in the same change set.

## 1. Intent

- The site should feel like a small, friendly game drawn in black ink on paper, not a 3D tech demo.
- The 3D models (Godot XR hand, KayKit knight and hexagon, painted plates, town map texture) read wrong and are dropped.
- A visitor who never scrolls still sees a complete, consistent site: the plain pages carry the same content and the same look.

## 2. Goals, non-goals, anti-goals

Goals:

- Six screens (press-start gate, then stages 1–5) drawn as SVG and DOM, driven by the one scroll number in `src/engine/core`.
- One small game detail per stage (a counter, a meter, a tap target), computed from content that already exists.
- One token set across experience, plain and admin: paper, ink, 2px ink border, hard offset ink shadow, pill buttons, yellow accent, red signal.
- `three` and every file that imports it leave the bundle.

Non-goals:

- No dark theme. The site is light only (dontlookup has none).
- No new database columns or migrations. Game numbers are derived from rows that exist; their labels are `site_text` rows.
- No sound redesign. Audio stays as it is.

Anti-goals (a failure even if it works):

- A copy of dontlookup's game, title, wordmark, or satire. Their art is used for coins, the three characters and small icons only; the story is the owner's.
- A second rendering system kept alive beside the new one. When the cutover lands, the WebGL path is deleted, not hidden behind a flag.
- Text baked into SVG. All user-facing text comes from `src/content` in English and Vietnamese.

## 3. Constraints

- `src/engine/core/**` stays plain TypeScript and keeps owning scroll, timeline, gates, quality and loading. The only core change is data: stage 3's `sceneTone` in `segments.ts` becomes `light`.
- Stage views read core state and draw; they never decide which stage is active.
- Nothing is created inside the frame loop. `teardown` removes every node, listener, timer and aborts async work.
- One public component or class per file; files over 200 lines are split.
- Reduced motion: every scrubbed motion has a still end state; counters show their final value.
- Phone width 500 px and desktop 1440 px are the two checked widths.
- Assets: every file under `public/art/dontlookup/` has a row in `docs/assets/manifest.md` with the author's permission recorded before the change merges.

## 4. Approaches

| Approach | Trade-off | Decision |
|---|---|---|
| Flat image planes inside the existing three pipeline | Keeps renderer, passes and frost loader; raster art in WebGL, blur on resize, a heavy dependency for flat pictures | Rejected |
| SVG and DOM stages, three removed | Sharp line art at any size, CSS and SVG animation, smaller bundle; the render layer and the loader are rewritten | **Chosen by the owner** |
| Keep the 3D models with an ink shader | No new art needed; the owner says the models are wrong | Rejected by the owner |

## 5. Visual language

Tokens change in `src/styles/tokens.css` and `docs/design/design-system/tokens.md` together.

| Token | Value |
|---|---|
| `--color-paper`, `--color-ink`, `--color-accent`, `--color-signal` | Keep current values (paper `#f4f3ef`, ink `#14140f`, yellow `#f2c31a`, red `#c0342a`) |
| `--border-ink` (new) | `2px solid var(--color-ink)` |
| `--shadow-hard` (new) | `4px 4px 0 var(--color-ink)`; pressed state `1px 1px 0` with a `3px` translate |
| `--radius-pill` | full pill for buttons and meters; cards `16px` |
| `--hud-*` dark glass tokens | Removed; the HUD sits on paper |
| Display font | `Baloo 2` (OFL, already installed). Marsipan is a paid FGD font ($7); it replaces Baloo 2 only if the owner buys a licence (§12 Known gaps) |
| UI font | `Nunito` (OFL, already installed) |
| Labels | Upper case, `--tracking-label`, `--text-label` |
| Line art | Original SVG uses a 3px ink stroke, round caps, and one shared `feTurbulence` + `feDisplacementMap` filter for the hand-drawn wobble, defined once per page |

## 6. Loader and gate

The loader keeps the why.zero rhythm (big counter, cover that opens, hold to enter) without WebGL.

1. First paint (`index.html`): paper, the large counter at `00`, unchanged markup.
2. Loading: the counter tweens from `loadProgress` (core, unchanged). Under it, a row of five ink coins (`coin.png`) drops in one by one at 20% steps.
3. Ready: the cover is an SVG ink scribble that draws itself across the screen (stroke-dashoffset), then the paper underneath shows the press-start screen.
4. Gate: a pill "hold to start" fills yellow from left to right while held (`holdDurationMs` from content). Release before the end drains it.

The frost shader, the hand model and `gate-draw` are deleted.

## 7. Stage host

- A stage is a React component plus pure functions: `vars(t)` returns the CSS custom properties for local progress `t` (`vars(1)` is the end state), optional `hold(p)` and `update(dt)`. The three-specific hooks (`mountFront`, `look`, `camera`, `pickables`, `driveCamera`) leave the contract.
- `src/engine/render/**` is deleted. `src/engine/stages/dom-stage-host.ts` mounts one root per stage once, toggles which is shown, and per frame only writes the variables; CSS does the transforms. `stage-segment.ts`, `beat-window.ts`, `stage-config.ts` and `disposal-tracker.ts` in `src/engine/stages/` stay.
- Tests run in Node: markup through `renderToStaticMarkup`, motion through `vars(t)`. No DOM test library is added.
- Quality tier `low` drops the wobble filter and parallax layers; nothing else differs.

## 8. Stages

The PNG characters named in the table (`new_yellow`, `new_blue`, `new_red`) are superseded by the code-built actors of §13.

Each stage keeps its id, length and end from `src/engine/core/segments.ts` and its copy from `stageCopy`. Panels (`src/panels/**`) keep showing headline and body; they get the card style from §5.

| Stage | Scene | Game detail | Data source |
|---|---|---|---|
| Press-start (gate) | Owner's name in display type, the three characters (`new_yellow`, `new_blue`, `new_red`) standing on the baseline, looking at the hold pill | Hold meter (§6) | `stageCopy`, `holdDurationMs` |
| 1 Player | One character walks in from the left as scroll advances; a stat card slides up | `YRS` = years of experience counting up; a bar fills over the stage. Not called a level: levels belong to the visitor progression (`progression-xp-level`) | `experience` rows (first start date to today) |
| 2 Shipped | Project covers as cards on a shelf, the characters gathering below; hold gate at the end | "Games shipped" counter ticking per card that lands | The curated `featured` stage refs and `stage.shipped.card-N-*` copy, as `stageDataShipped` reads them today |
| 3 Stack | Coins (`coin.png`, `coin3d.png`) stacking into columns, a skill icon (`simple-icons`) printed on each coin; hold gate at the end (same pill as §6) | Tap a coin to flip it; a "skills collected" counter; tapped state lives for the visit only | The curated `coins` stage refs, as today |
| 4 Timeline | An ink road drawn left to right (stroke-dashoffset by scroll), a signpost per year | Year meter in the HUD style; current milestone in a yellow tip | `experience` and `education` rows |
| 5 Explore | A hand-drawn SVG map that pans and zooms (keeps D27 controls: drag with inertia, wheel and pinch zoom, WASD), one marker per project, `cursor_lens.png` as the pointer over markers | Marker card in the yellow tip style; List switch keeps the grid | Published projects |

`pay.jpg` and `icon_launch.png` have no slot yet; `icon_launch.png` is the "visit project" button icon. If `pay.jpg` gets no slot during the build, it is deleted with its manifest row.

## 9. Transitions

Core keeps the four cover ids in `segments.ts` and their swap points in `src/engine/core/covers/`; only the drawing changes, as DOM and CSS on a full-screen layer above the stages:

| Cover | Drawing |
|---|---|
| `paper` | A paper sheet slides up over the outgoing stage |
| `shatter` | The ink scribble of §6 (the WebGL frame capture is gone) |
| `tunnel` | An ink circle iris closes on the centre, then opens |
| `cut` | A hard cut with one ink frame line |

## 10. Delivery

Work lands bead by bead on `greenfield/reset`. While beads are open, the branch may run DOM stages beside the old ones; the WebGL path was deleted in Task 2 (recoverable from branch `backup/pre-ink`), and `main` only receives the branch after the last bead.

There are no mockups. The owner reviews each stage on the running site at 1440 px and 500 px when its bead is done; `scripts/fidelity-shots.mjs` captures those shots for the review instead of comparing against Port (`docs/operations/fidelity.md`). A bead closes only after the owner accepts its shots.

## 11. Everything else that changes with it

| Area | Change |
|---|---|
| HUD (`src/hud/**`, `src/styles/hud-*.css`) | Paper pills with ink border and hard shadow; dock, ruler, timeline, language and sound keep their behaviour |
| Panels and contact dialog | Card style from §5 |
| Plain pages (`src/plain/**`, `plain.css`, `works*.css`, `project-page*.css`) | Same tokens; project cards and buttons use the card and pill styles; characters and coins appear as decoration only where the experience shows them |
| Admin (`src/admin/**`, `admin-shadcn.css`) | shadcn theme variables mapped to the new tokens (border, shadow, radius); the Story tab's stage preview is data-only and keeps working unchanged |
| Content | New `site_text` keys for the game labels (`game.level`, `game.shipped`, `game.skills`, `game.year`), English and Vietnamese, in the snapshot seed |
| Assets | `public/models/**` and the `public/art/*` plates used only by the old stages are deleted with their manifest rows; `public/art/dontlookup/**` rows are added |
| Packages | `three` and `@types/three` removed |
| Tests | Each stage: `enter` + `scrub(1)` leaves the end-state attributes; teardown leaves the host empty; `tests/architecture.test.ts` forbids `three`; a11y run on plain pages; `scripts/fidelity-shots.mjs` captures the six screens at 1440 and 500 |
| Docs | `docs/decisions.md` (new D33 superseding D32, D24 and the render parts of D27), `docs/features/stages`, `loader`, `hud`, `rendering` (retired), `docs/design/design-system/tokens.md`, `DESIGN.md`, `docs/assets/manifest.md`, the status table in `docs/README.md`, one Vietnamese lesson in `docs/learning/` |

## 12. Left to the builder

- Exact SVG drawings for the name, road, signposts and map, within §5.
- Beat windows inside each stage.
- File split inside each stage folder.
- Bead breakdown: one epic, one child per row of §8 and §9.

## 13. Actors layer (owner feedback 2026-11-24)

The three flat PNG characters cannot do enough. Characters become code-built 3D "jelly people" with many actions; project images keep their colours.

| Topic | Decision |
|---|---|
| Images | Project covers keep their original colours inside an ink frame (2px ink border, hard shadow). The duotone filter is removed everywhere |
| Who draws actors | One `three` canvas, `src/engine/actors/**`, fixed over the stage host, `aria-hidden`, `pointer-events: none`. Backgrounds, text, cards, coins and the map stay SVG/DOM |
| Character | Built in code from shared capsule and sphere geometries: body, head, two arms, two legs, two dot eyes. Colours yellow `#f6cf6b`, blue `#6b8fae`, red `#c64a3a` (the three PNGs), `MeshToonMaterial` with a 3-step ramp, ink outline by inverted hull. No asset files |
| Actions | `idle`, `walk`, `run`, `jump`, `carry` (arms up holding a prop), `drop`, `cheer`, `wave`, `lean`, `point`. Each is a pure function of phase returning joint angles and offsets |
| Props | `card` (plane with the project cover texture, original colours, ink frame) and `coin` (disc with the skill mark), held at the hands during `carry` |
| Choreography | Each stage exports a pure `cast(t, layout)` returning actor poses (position in CSS px, scale, facing, action, phase, prop). `layout` is read from `data-actor-anchor` elements in the stage's DOM once per show and per resize, never per frame |
| Camera | Orthographic, one unit = one CSS px, so actors line up with DOM anchors at any width |
| Reduced motion | Poses at `t = 1`, `idle` without loops |
| Tier `low` | Half the crowd, no outline pass, pixel ratio 1 |
| Loading | The actors chunk loads after first paint and joins the loader's `late` group; stages read correctly before it arrives |
| No WebGL | Actors are skipped; the stage stays readable and plain mode is offered as today |
| Rules | Core stays free of `three`; only `src/engine/actors/**` may import it (architecture test). Nothing is created in the frame loop; actors and geometries are pooled; `stop()` disposes renderer, geometries, materials, textures |

This supersedes the PNG carriers, walkers, crowds and runner in §8 and Tasks 15–18; their choreography moves into each stage's `cast`. D34 records it.

## 14. 3D world stages (owner feedback 2026-11-25)

Owner feedback: actors and panels overlap, stages feel empty with no focal point, the loader is slow on every reload, Timeline highlights the wrong row and the scroll into Explore is too long, Explore needs a full-screen map with more information that the admin can shape, dontlookup's coin is not ours, and the camera should give depth like dontlookup. The owner chose real 3D scenes and a map that is code-built by default with an optional admin-uploaded model.

| Topic | Decision |
|---|---|
| World | One persistent `three` scene (`src/engine/world/**`, replaces the orthographic actors overlay in `src/engine/actors/**`, which moves under it). Perspective camera, paper ground plane with ink lines, fog to paper colour, toon materials with ink outline |
| Focal point | Each stage is a 3D set with one large subject in the frame centre, as why.zero does; the camera dollies, tilts and orbits with the stage's local progress (pure `cameraPath(stageId, t)` returning position, target and fov) |
| DOM | Headline, panels, info cards and HUD stay DOM. Stage bodies keep only text and info cards; scenes own every drawn object. Panels sit in fixed safe zones; each camera path frames its subject outside them, so nothing overlaps |
| Actors | Jelly people stay; `cast` returns world positions on the ground (x, z) instead of CSS px anchors. Depth sorting handles actor overlap |
| Coin | Our own coin, code-built: a thick ink-rimmed disc with a stamped `L` and the skill mark on the face; a 3D mesh in scenes and an SVG twin for DOM (loader, ticker). `coin.png` and `coin3d.png` are no longer used |
| Sets | Press-start: the trio on a round pedestal with a slow coin fountain behind. Player: the hero on a podium beside a 3D YRS board. Shipped: a 3D shelf of project boards (covers in colour) the crew carries in. Stack: a 3D basin the crew fills with skill coins. Timeline: a 3D road winding into depth; the camera follows the runner past signposts. Explore: full-screen map |
| Explore | Full-screen 3D map, top-down with tilt, pan and zoom. Built in code from map data (zones, roads, trees, buildings, one pin per project with a cover thumbnail). The admin edits map data and may upload one GLB model that replaces the code-built ground. The info card shows title, category, year, role, stack chips and the project link |
| Admin map data | New `explore_map` content (zones, pin positions per project, labels, colours, optional `model_path` in Storage). New migration with RLS and pgTAP, local only until the owner approves it (D28) |
| Loader | Progress comes from real work (scene build, texture decode), not a timer. Repeat visits (a session flag plus the HTTP cache) finish in under 400 ms. The why.zero counter rhythm stays |
| Scroll | Timeline is shorter (length 150) and ends with an auto gate into Explore |
| Timeline highlight | On entry the first milestone is active; highlight, tip and year follow the runner from the first frame |
| Tiers | Low: no outline, half crowd, pixel ratio 1, simpler map. No WebGL: DOM-only stages and the plain offer |

This supersedes §13's orthographic overlay and the DOM drawings in §8 for subjects; D35 records it.

## 15. Experience quality rules (owner feedback 2026-11-25)

The owner asked that the 3D work meet why.zero's experience standard, not just exist. These rules come from the reference research in Port `docs/research/reference-site/` (stages.md §4–§7, choreography.md §8) and bind every stage.

| # | Rule |
|---|---|
| Q1 | A non-empty first screenful: every stage shows its subject and first line at `t = 0`; entering a stage holds the scroll until the first line has arrived or 1 s has passed |
| Q2 | Text is triggered, then timed: a line arrives when `t` crosses its window and plays its arrival (out-expo, 0.8 s) on the clock, independent of scroll speed; exit 0.3 s |
| Q3 | Scroll moves the camera or the depth, not only objects. Each component reads its own overlapping window `hv(t, a, b)`; no master timeline; avoid S-curves on whole-stage ranges |
| Q4 | The pointer adds depth: a camera rig offsets with the pointer (small amplitude, eased) and falls to zero over the last 15% of a stage that ends in a hold |
| Q5 | Scroll speed is a second channel: smoothed scroll speed stirs something (crowd sway, coin spin, road dust) without easing lag |
| Q6 | Scroll feel: target eases at 7.5% per frame at 60 Hz (frame-rate independent), snaps within half a pixel, is clamped to the active stage, and lengths ×0.7 under 768 px |
| Q7 | Holds appear at 95% and hide below 90%; releasing early reverses over a short fade; pressing again within 500 ms resumes; the hold drives the stage's visuals; the next transition starts from the hold's end state |
| Q8 | Hide heavy work: the next stage's set is built while the current one plays; nothing builds at the moment of a transition |
| Q9 | Cut only where the last frame of one stage matches the first of the next (Timeline end into Explore) |
| Q10 | Safe zones: headline, panels and HUD own fixed regions; every camera frames its subject outside them at 1440 and 500; no actor, set object or card is ever behind text |
| Q11 | One focal subject per stage, centred in the free area, at least a third of the free area's height |
| Q12 | Explore is the call to action: full screen inside a 10 px inset frame, pins open a card with the project's facts and link, the guide points at it |

## 16. Full-screen layout (owner decision 2026-11-25)

Fixed DOM panels took about half the screen, so no camera could frame the 3D subject without overlap. The owner chose why.zero's layout: the scene owns the screen and text arrives in beats.

| Topic | Decision |
|---|---|
| Scene | The world canvas fills the viewport on every stage; each camera frames its subject in the centre third with breathing room |
| Stage title | Small: an `ink-label` kicker plus a short title in the top-left corner (max ~22% of width at 1440, one line at 500); no large headline block |
| Body text | Beat lines, not panels: each line is a short phrase that arrives at its beat (§15 Q2), sits in one of four corner slots (top-left, top-right, bottom-left, bottom-right) chosen per beat so it never covers the subject, and leaves before the next beat in the same slot. At most two lines on screen |
| Cards and lists | No permanent cards or lists over the scene. Facts the scene shows (milestones, project facts, skills) are labels in 3D (boards, signs, coins) or one transient beat card per beat. Full lists live on the plain pages, linked from the menu |
| Counters | One small `ink-pill` counter per stage, in the title corner |
| Explore | Map only, full screen in the 10 px frame; title collapses to the corner kicker; the pin card is the only panel and opens beside its pin |
| Narrow (< 768 px) | Title top-left, beat lines bottom, one at a time; the scene centre sits in the middle 60% of the height |
| Measure | A layout test asserts that, at 1440×900 and 500×900, every DOM box over the scene lies inside its slot and no slot intersects the subject's projected box |

This supersedes the content-layer and panel placement in §5/§9 and the "Panels stay" lines in §14; D36 records it.

## Known gaps

- Manifest rows for `public/art/dontlookup/**` need the author's name, the date of the email permission, its scope and the credit line from the owner.
- Marsipan is paid ($7, FGD licence covers self-hosted webfonts). The owner decides whether to buy it; until then Baloo 2 stays.
- No measured performance yet for SVG filters on a mid-range phone; `low` tier drops the filter if it costs frames.
