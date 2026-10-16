# Portfolio v4: documentation

Status: Draft (greenfield rebuild of `src/` is on `greenfield/reset`; the HUD shell follows Port `20-hud` and is waiting on a 1440 px and 500 px compare)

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
| [operations/](operations/README.md) | Deployment, performance, search, greenfield salvage |
| [learning/](learning/README.md) | Lessons in Vietnamese |
| [orchestration/](orchestration/README.md) | Orchestrator brief, worker briefs, METRICS reports |

## 2. Status

| Area | Exists | Does not exist |
|---|---|---|
| Engine and HUD (M2) | Empty core (scroll, snapshot, Node tests), DOM stage host (D33), loader counter, HUD shell from Port `20-hud` on the story snapshot. Epic `long18_github_io-kd8` | Owner compare at 1440 px and 500 px against `prototypes/screens/story.html` (`kd8.6`) |
| Stages and fidelity (M4) | Ink redesign (D33, D34): DOM stages (press-start, Player, Shipped, Stack, Timeline, Explore map) driven by CSS variables, covers, loader with scribble and coins, ink HUD, plain pages and admin on paper, actors layer (code-built `three` jelly people over the stages, lazy-loaded) with casts on all six screens. `scripts/fidelity-shots.mjs` captures owner-review shots (`docs/operations/fidelity.md`) | Owner acceptance of each stage's 1440 px and 500 px shots (beads stay open until then); admin visual check (needs local Supabase); a11y e2e gate (bead `long18_github_io-4cv`); permission details in the dontlookup manifest rows; Marsipan font (owner decides); performance on a real phone |
| Agent governance | `CLAUDE.md`, `DESIGN.md`, beads, commit and beads skills, docs check scripts, `pnpm verify` | Full feature gates in CI |
| Foundation designs | Architecture, project structure, toolchain list, testing rules, governance, pnpm lock, v4 `src/` tree placeholders, `no-restricted-imports` on `src/engine/core/**`, `tests/architecture.test.ts` | Engine packages; architecture lint in CI |
| Feature plans | Index of planned features | Built features; schemas applied |
| Design system | Contract, token names, `src/styles/tokens.css` as a Tailwind `@theme` | Motion inventory filled |
| Host | GitHub Pages; `verify.yml` on every pull request and push, `pages.yml` deploys on push to `main` and on `publish` dispatch; `scripts/build-content-snapshot.mjs` | Snapshot wired in CI against production Supabase |
| Data (M3) | Content schemas and the build-time snapshot are back. `/admin` is lazy, on paper, with the top bar (Overview, Projects, About, Story, Insights, Game Design). Publish and the resource editors are the restored M3 admin | Insights charts and the Game Design editors still read as placeholders. Plain pages return at M6 |
| Legacy tree | Next.js site (v3) archived as a static export at `public/archive/v3/`; source removed; `pages.yml` deploys on push | Delete kill-switch `public/sw.js` after old installs expire |
| Vite scaffold | `index.html` first-paint backdrop and counter, experience at `/`, plain pages prerendered, `pnpm verify` (`check-i18n` still waits) | `check-i18n` |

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
