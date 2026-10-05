# Portfolio v4: documentation

Status: Draft (Vite app, engine core, staged three.js scenes, HUD, plain pages, and `pnpm verify` exist; remote data and polish remain)

This folder holds what is planned and what is verified for portfolio v4. Documents describe the current state, not session history.

## 1. Contents

| Entry | Holds |
|---|---|
| [decisions.md](decisions.md) | Every decision with its reason |
| [roadmap.md](roadmap.md) | Milestones |
| [foundation/](foundation/README.md) | Architecture, structure, toolchain, testing, governance |
| [features/](features/README.md) | One folder per feature |
| [design/](design/README.md) | Design contract, tokens, rules, motion |
| [assets/](assets/README.md) | Pipeline and manifest |
| [operations/](operations/README.md) | Deployment, performance, search |
| [learning/](learning/README.md) | Lessons in Vietnamese |
| [orchestration/](orchestration/README.md) | Orchestrator brief, worker briefs, METRICS reports |

## 2. Status

| Area | Exists | Does not exist |
|---|---|---|
| Engine and HUD (M2) | Pure core: scroll, timeline, gates, covers, quality stepper, loading, engine facade with payload intents; Zustand store; wheel/touch/keyboard input; stage segments from content; React HUD (gate, hint, loader, ruler, timeline, dock, sound, language, keys line, gate idle tip); EN/VI via `t()`; light-scene HUD tokens (`.hud[data-tone='light']`); camera rig via `applyCamera`; plain routes under `src/plain/**` | Device-tuned performance; subject glass/VFX shaders (M5) |
| Stages and fidelity (M4) | All six stage views, visual framing pass, in-frame tests, Port fidelity scripts documented under `docs/operations/fidelity.md` | Uncommitted framing tree on disk until bead `581` commits land |
| Agent governance | `CLAUDE.md`, `DESIGN.md`, beads, commit and beads skills, docs check scripts, `pnpm verify` | Full feature gates in CI |
| Foundation designs | Architecture, project structure, toolchain list, testing rules, governance, pnpm lock, v4 `src/` tree placeholders, `no-restricted-imports` on `src/engine/core/**`, `tests/architecture.test.ts` | Engine packages; architecture lint in CI |
| Feature plans | Index of planned features | Built features; schemas applied |
| Design system | Contract, token names, `src/styles/tokens.css` as a Tailwind `@theme` | Motion inventory filled |
| Host | GitHub Pages; `verify.yml` on every pull request and push, `pages.yml` deploys on push to `main` and on `publish` dispatch; `scripts/build-content-snapshot.mjs` | Snapshot wired in CI against production Supabase |
| Data (M3) | zod schemas, migrations + RLS, build-time snapshot, `publish` Edge Function, lazy `/admin` (About, Projects with **sections/blocks/media** Page tab, Story, Overview, publish checks, media bucket); remote seed (32 projects); `pnpm m3:publish-preflight` green; `pages.yml` in repo | **Push `main`** (~140 commits) so GitHub replaces legacy `deploy.yml` with v4 **Deploy Pages** (`pnpm m3:post-push-check`); owner **Publish site** smoke (202 + Actions run → live change) — see [remaining-beads.md](operations/remaining-beads.md) |
| Legacy tree | Next.js site (v3) archived as a static export at `public/archive/v3/`; source removed; `pages.yml` deploys on push | Delete kill-switch `public/sw.js` after old installs expire |
| Vite scaffold | `index.html`, `src/app.tsx` (canvas, engine, store, input, frame loop, HUD, audio attach), `src/styles/base.css` (Tailwind + tokens), v4 folder tree, stage views under `src/engine/stages/**`, build-time `loadSnapshot`, `pnpm verify` includes build | — |

## 3. Source of truth

When sources disagree: passing tests, then the public types of `src/engine/core` and `src/content`, then these documents, then `DESIGN.md`.

## 4. Shape of a document

- Title, then a `Status:` line: `Researched`, `Planned`, `Prototyped`, or `Draft`.
- Numbered H2 sections, so `file.md §3` is a stable reference.
- A final `## Known gaps` section.
- Every folder has a `README.md` listing everything in it.

`node scripts/check-docs.mjs` enforces all four and every relative link.

## Known gaps

- Several feature READMEs are in progress; others stay stubs until their milestone opens.
- No diagrams yet.
- Motion inventory in the design folder is not filled.
