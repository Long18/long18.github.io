# Decisions

Status: Draft

One row per decision. A decision is added here in the same change that acts on it.

## 1. Product

| # | Date | Topic | Decision | Why |
|---|---|---|---|---|
| D1 | 2026-11-22 | Version | This site is portfolio v4, built from scratch in this repository | Clean runtime; earlier generations archive under `public/archive/` |
| D2 | 2026-11-22 | Experience | Plain Three.js engine in TypeScript; interface in React 19 with Tailwind 4 and shadcn/ui | Learn the engine directly; keep the owner's interface stack |
| D3 | 2026-11-22 | Package manager | pnpm | Owner default |
| D4 | 2026-11-22 | Package versions | Newest of each package at scaffold time; pin only for compatibility | Fresh base |
| D5 | 2026-11-22 | Narrative | Portfolio as a short game-like story: gate, then stages Player, Shipped, Stack, Timeline, Explore | Fast read for recruiters; depth for peers |
| D6 | 2026-11-22 | Languages | English primary, Vietnamese secondary | Owner audience |
| D7 | 2026-11-22 | Type and palette | Baloo 2 display, Nunito UI; paper and ink with a three-step yellow accent | Friendly, readable, distinct |
| D8 | 2026-11-22 | Empty content | Published records may have empty fields; UI shows "Coming soon" / "Sắp có" | Ship what exists |

## 2. Architecture and data

| # | Date | Topic | Decision | Why |
|---|---|---|---|---|
| D9 | 2026-11-22 | Shape | Modular monolith with a pure `engine/core`; intents in, snapshot out | Testable rules; React HUD without coupling to Three.js |
| D10 | 2026-11-22 | Content store | Supabase (Auth, Postgres, Storage, Edge Functions); Refine admin at `/admin` | Owner stack; one deploy |
| D11 | 2026-11-22 | Public reads | Build-time JSON snapshot per locale from published rows | Fast first paint; site works if Supabase is down |
| D12 | 2026-11-22 | Host | GitHub Pages via GitHub Actions. **No Vercel.** Supersedes Port research D32 / W33 (Vercel deploy hook) for this build | This repository already serves from GitHub; one host only |
| D13 | 2026-11-22 | Publish rebuild | Edge Function (owner-only) triggers a GitHub Actions workflow (`repository_dispatch` / `workflow_dispatch`), never a Vercel hook | Secret stays server-side; browser never sees it |
| D14 | 2026-11-22 | Modes | Experience (WebGL) and Plain (accessible HTML) share one content source | Crawlers, reduced motion, no-WebGL |
| D15 | 2026-11-22 | Admin placement | Lazy `/admin` in the same deployment; not in the public bundle | One pipeline, one domain |

## 3. Agent tooling

| # | Date | Topic | Decision | Why |
|---|---|---|---|---|
| D16 | 2026-11-22 | Tasks | beads (`bd`); `.beads/` export committed; no bead IDs in commits | Shared work across agents and machines |
| D17 | 2026-11-22 | Cost tools | TokenEconomizer on; Ponytail `full` for code, `lite` for docs; this repo's rules win | Less waste, less code |
| D18 | 2026-11-22 | Skills in repo | `.agents/skills/` once; `.claude/skills` links to it; start with `commit` and `beads` | One copy for every agent tool |
| D19 | 2026-11-22 | Orchestration | Orchestrator = Claude Opus 5.5 (not Fable); splits beads. Cursor CLI workers use non-thinking models and return metrics only | Cut orchestrator tokens; owner model pick |
| D20 | 2026-11-22 | Git author | Local `user.email` is the personal address `us.thanhlong18@gmail.com`; local `user.name` is `William`. Never commit as the company address | Public personal site; matches prior history on this repository |
| D21 | 2026-11-22 | Milestone order | Plain mode and polish runs right after content: M3 → M6 → M4 → M5 → M7 | Real content can ship in an accessible site while stages are built; proves the content model before 3D work depends on it |
| D22 | 2026-11-22 | Plain pre-render | After `vite build`, a script renders the plain React pages with Vite `ssrLoadModule` + `react-dom/server` into `dist/<path>/index.html`; no new package. URLs: `/` and `/vi/` (plain home in the HTML; the experience mounts over it when the browser can run it), `/about/`, `/projects/`, `/projects/<slug>/`, `/contact/`, `/versions/`, each also under `/vi/` | One URL to index and share; content in the page source; crawlers and no-WebGL visitors get the same address |
| D23 | 2026-11-22 | Accessibility checks | `@playwright/test` and `@axe-core/playwright` run axe over every pre-rendered page with JavaScript disabled, both locales, in CI | M6 is done only when plain pages pass automated checks |
| D24 | 2026-11-23 | Stage assets | Port's CC0 models (Godot XR hand, KayKit knight and hexagon pieces) and the owner's generated placeholder art are copied into `public/models/` and `public/art/` with their licences recorded, and replace the primitive placeholders | Owner's choice; the primitives looked crude and these assets already have clear licences |
| D25 | 2026-11-23 | Skill icons | Stack's coins draw icons from the `simple-icons` package (CC0 icon data), imported by name so only used icons ship; skills without one fall back to up to three letters (W41) | Owner's choice over vendoring SVGs |
| D26 | 2026-11-23 | Interface icons and patterns | Controls use `runeicons-react` (Apache 2.0, tree-shaken named imports, outline style); skill brand marks stay on `simple-icons` (D25) and the app mark stays the favicon. Interaction patterns follow Nexvyn UI's components as written in `docs/design/design-system/rules.md` §7–§9; our tokens (D27 in Port) keep colour, type and radius | Owner's suggestion; one consistent icon set instead of text glyphs and ad-hoc SVG |
| D27 | 2026-11-23 | Explore | Stage 5 is Port W40's pannable, zoomable map (drag with inertia, wheel and pad zoom, joystick/WASD, marker card fitted beside its marker, project flight); a List switch shows Port D35's Grid with quick look (Deck on narrow) for keyboard and phones | Owner's choice between Port D35 and W40, which disagreed |
| D28 | 2026-11-23 | New tables | Analytics, progression and project sections/blocks/media are written as migrations with RLS and pgTAP and run only on the local stack (ports 553xx); nothing is applied remotely until the owner approves each migration | Owner's choice; CLAUDE.md keeps migrations and RLS under owner approval |
| D29 | 2026-11-23 | Archive | v1 and v2 move from `public/v1.0` and `public/v2.0` to `public/archive/v1` and `public/archive/v2` as Port D33 says, with a fixed back link, `noindex`, and redirects from the old URLs | Owner approved touching `public/archive` for this move |
| D30 | 2026-11-23 | Embed hosts | An `embed` block accepts links from YouTube (and youtube-nocookie), Vimeo, itch.io, Streamable and Loom; any other host is refused in the admin | Owner's choice; Port project-editor Known gaps left the list open |
| D31 | 2026-11-23 | Ad-blocker dev URLs | Under `src/`, folder and file names must not use EasyList keywords (`analytics`, `consent`, bare `events`) in Vite-served paths; use `visit-track/`, `preference-banner/`, `preference-store`, `event-allowlist`. User-facing copy and storage keys stay `consent` | `ERR_BLOCKED_BY_CLIENT` on module GET in browsers with ad filters |
| D32 | 2026-11-23 | UI reference | The only UI reference is Port `prototypes/screens/`, `prototypes/layers/20-hud`, and `docs/features/hud/README.md` §1. This repo's current HUD, panels, and stage chrome are not a reference. Rebuild `src/` as M1, then M2, then a 1440 px and 500 px check against `prototypes/screens/story.html`, then M3, then M4–M7. Host stays D12 (GitHub Pages via Actions, no Vercel). This order supersedes D21 for the rebuild | Owner ordered a greenfield reset after the built HUD diverged from the prototypes |
| D33 | 2026-11-24 | Stages | Stages are SVG/DOM React components driven by CSS variables; three removed; dontlookup art under author permission; supersedes D32, D24, and the WebGL parts of D27 | Owner rejected the Port 3D look and models |
| D34 | 2026-11-24 | Actors | Characters are code-built 3D jelly people drawn by one `three` canvas over the DOM stages (`src/engine/actors/**`); `three` 0.187.0 returns but may be imported only under `src/engine/actors/**` (architecture test); supersedes D33's "three removed" and the PNG characters in stages | The owner wants many actions; the dontlookup 3D files are static meshes without rigs |
| D35 | 2026-11-25 | World | Stages render in one persistent `three` world with a perspective camera per stage path; DOM keeps text, info cards and HUD; jelly actors live in `src/engine/world/**` (actors under `world/actors`); `three` may import only under `src/engine/world/**`; supersedes D34's orthographic overlay | Owner feedback: depth, focal point, DOM overlap |
| D37 | 2026-11-25 | Page changes | Page changes use the native View Transitions API, no package: router navigations run in `document.startViewTransition` (`src/app/page-transition.ts`), plain pages use cross-document `@view-transition` (`src/styles/page-transitions.css`); a project cover is named `project-cover` and flies to the project page's hero; other changes dim the old page while the new one opens bottom to top like a curtain (D38 retunes the slide); reduced motion is instant and browsers without support get a fade. Shipped's "See all projects" button and Explore's List control open `/projects/`, so the in-experience list overlay is gone (the links stay for keyboard and screen readers); extends D36 | Owner approval 2026-11-25; Port neuv study (cover flies to the next hero under a veil) |
| D36 | 2026-11-25 | Layout | The 3D world fills the screen on every stage; DOM text is a small title corner (kicker, short title, one counter) plus short beat lines in four corner slots, at most two at a time (one under 768 px); no permanent cards or lists over the scene, full lists stay on the plain pages linked from the menu; supersedes the fixed panels and the content-layer placement in §5/§9 | Owner decision 2026-11-25: the scene had no room for the 3D subject beside half-screen panels |
| D38 | 2026-11-26 | Motion | Text, image and curtain motion use GSAP (`gsap` 3.15, free licence incl. SplitText, ScrambleText, CustomEase), imported only under `src/motion/**`; helpers `revealLines`, `scrambleTo`, `revealImage`, `flipTransform`, `useReveal` return a cleanup and jump to the end state under reduced motion; ease curves in `src/motion/ease.ts` equal the `--ease-*` tokens (tested); `engine/core` never imports gsap (lint); D37 View Transitions stay for page changes; the virtual scroll stays custom (no Lenis) | Owner approval 2026-11-26 after studying auge-xp, spykercars, siglitos |
| D39 | 2026-11-26 | Works | Works gets a fourth layout, Cards: the plain version of the Explorer's card floor (D40), beside Showcase, Grid and Deck, which stay as they are. Its project link reuses the `project-cover` flight; not in the Port prototypes | Owner request 2026-11-26 |
| D40 | 2026-11-26 | Explore | Stage 5 opens on an endless, tilted floor of playing cards (reference: The Cool Club clip) instead of the town map: the cards stand with their backs to you on entry and fall flat in a wave, a picked card flies to the middle and stands up to face you with the Deck's controls (previous, next, flip, open, close), "Open the project" flies its picture to the project's hero (`project-cover`), and a picture much taller than a card folds in 2 or 3 panels. The 3D town map stays behind a Map/Cards pill beside List and the world set stops drawing the town while cards show. The card floor is `src/components/cards/`, shared with the Works Cards layout (D39). Changes the default view of D27, which otherwise stands | Owner decision 2026-11-26: cards by default, map behind a toggle |
| D41 | 2026-11-26 | Stages | Stages 1 to 4 are rebuilt in the look of Zero University (`why.zero.university`): its own models, KTX2 atlases, textures and shader ideas, scrubbed by the same scroll value so scrolling back reverses them; the copy comes from the owner's content. Stage 1 (player) shows Zero's hand with the skill coins circling it. This replaces the jelly-people worlds (D35) for those stages and the "no 3D models" rule (D33). The assets have no licence (see `docs/assets/manifest.md`): trial only, not to be pushed or deployed | Owner decision 2026-11-26; work split with the stage 2 and 4 review |
| D42 | 2026-11-26 | Tasks | Beads is removed: no `.beads/`, no `bd` commands, no beads skill, no `bd prime` session hook, no beads git hooks; work is tracked in the owner's own notes and in git. Supersedes D16 and the beads half of D18. Older documents (runbooks, reports, the parity backlog) keep their bead ids as history | Owner decision 2026-11-26 |

| D43 | 2026-11-27 | Stages | Port Zero University 1:1 first, personalise later: stages 1 to 4, the loader, the gate and the HUD copy Zero's page exactly, including its own text sprites (`texts.ktx2` with its reveal shader, `src/engine/world/zero/zero-text-specs.ts`) instead of the owner's stage copy, and its scene coordinates, cameras, shaders and timings read from the original page's source. The owner's copy stays on the plain pages; a personalisation plan comes after the port. Amends the copy rule of D41 | Owner decision 2026-11-27 |
| D44 | 2026-11-27 | Stages | Zero's stages 1 to 4 hand over inside the world, as on the original page: the paper veil, rise, recul, camera dolly and `StageCurtain` of the neuv-style handover no longer play there (`createHandoverDriver` treats those stages as not running) and stay for the explorer. The stage holds last Zero's 3 s (stage 1) and 1.5 s (stage 3), set per segment. Follows D43 | Owner decision 2026-11-27 (D43) |
| D45 | 2026-11-27 | Stages | Behind `Introducing` and the rest of stage 4, the clouds part onto the owner's project card floor instead of Zero's aerial city (`world.ktx2` is no longer loaded); the floor is the explorer's own `CardFloor`, drawn under a transparent world canvas. Amends D43 | Owner decision 2026-11-27 |

## Known gaps

- XP / visitor accounts, analytics allowlist, and Game Design admin tables are planned later; record them when those features start.
- Exact GitHub Actions secret names for the publish trigger are not written yet.
