# Portfolio v4: documentation

Status: In progress (v4 runs from `main`; what exists and what does not is in section 2)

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
| [analytics/](analytics/README.md) | Consent, telemetry tiers, compliance CI |
| [operations/](operations/README.md) | Deployment, performance, search, greenfield salvage |
| [learning/](learning/README.md) | Lessons in Vietnamese |
| [orchestration/](orchestration/README.md) | Orchestrator brief, worker briefs, METRICS reports |

## 2. Status

| Area | Exists | Does not exist |
|---|---|---|
| Engine and HUD (M2) | Empty core (scroll, snapshot, Node tests), DOM stage host (D33), loader counter, HUD shell from Port `20-hud` on the story snapshot. Epic `long18_github_io-kd8` | Owner compare at 1440 px and 500 px against `prototypes/screens/story.html` (`kd8.6`) |
| Stages and fidelity (M4) | Zero port personalised (D47): lineage palette (`--lineage-*`, `--scene-*`), owner's stage lines with Zero's reveal and Zero's type (D51: tiers, script swash; no `texts.ktx2`), stage 2's arm, fullscreen curtain and glass refraction matched to Zero, owner's mark in the dock and loader, lineage on `/versions/`; Zero's models, atlases, clips, sounds and fonts still to replace (published under D52). Ink redesign (D33); **Wave 3 built** (pending owner-confirmed tests): own `InkCoin` (no dontlookup `coin.png`), loader progress on `boot:fonts` / `boot:stage-host` / `boot:world` with repeat-visit fast path (`portfolio.loaded:v1`), Timeline length 150 and first-milestone highlight fix, Explorer reel on arrival with no card flip and a scroll-held cloud cover over the stage 4 floor (D49), persistent 3D world (D35) with sets for all six screens, full-screen Explore map from `explore_map` data + Story **Map** admin tab, local migration `20261125100000_explore_map.sql` not applied remotely (D28). Full-screen layout (D36): DOM keeps beat lines and the stage bar (D72, no stage names); world draws subjects. Cameras and sets are reframed to the free area and measured by `tests/engine/world/*-framing.test.ts` at 1440 and 500 px. Covers, scribble loader, ink HUD, plain pages | Owner `pnpm verify` and 1440 px / 500 px shots (`scripts/fidelity-shots.mjs`, `docs/operations/fidelity.md`); admin visual check; a11y e2e (`long18_github_io-4cv`); dontlookup permission rows (lens cursor still used); Marsipan; phone performance |
| Style system and motion (epic `xuw.41`, D38) | One display face (Fraunces, stand-in for Hobeaux) and tokens only in `tokens.css`, tested; GSAP helpers in `src/motion`; loader word and curtain; stage beats (title corner and arrival curtain removed, D72); scroll speed in the snapshot and held-input lock; Explore cursor chip and card-to-hero flight; plain page title and figure reveals; page-change curtain; all built locally, not pushed | Owner watch-through of every effect (the browser pane was hidden during the build, so no animation was seen), 500 px and Vietnamese check, Hobeaux licence, glitch bands like auge, stage title shown during the recede, Works duplicate key warning (`xuw.41.1`) |
| Loading skeletons (D65, D87, `docs/features/skeleton/`) | Admin data placeholders (`src/admin/kit/skeleton-*.tsx`); media file load uses `MediaLoadReveal` canvas dissolve on public and admin imgs/videos; unit tests in `tests/components/skeleton.test.tsx` and `media-load-reveal.test.ts` | Browser check of data skeletons and media dissolves at 1440 px and 500 px |
| Agent governance | `CLAUDE.md`, `DESIGN.md`, the commit skill, docs check scripts, `pnpm verify` | Full feature gates in CI |
| Foundation designs | Architecture, project structure, toolchain list, testing rules, governance, pnpm lock, v4 `src/` tree placeholders, `no-restricted-imports` on `src/engine/core/**`, `tests/architecture.test.ts` | Engine packages; architecture lint in CI |
| Feature plans | Index of planned features | Built features; schemas applied |
| Design system | Contract, token names, `src/styles/tokens.css` as a Tailwind `@theme`; no colour literal in code outside the token mirrors (D48): Explore, the actors, effects, world lights, cards, ink coin and admin read tokens, guarded by `tests/styles/ts-colour-literals.test.ts` | Motion inventory filled; stage 1 to 4 sets and the HUD still on the guard's allowlist; no guard for sizes and durations in code |
| Host | GitHub Pages; `verify.yml` on every pull request and push, `pages.yml` deploys on push to `main` and on `publish` dispatch; `scripts/build-content-snapshot.mjs` | Snapshot wired in CI against production Supabase |
| Data (M3) | Content schemas and the build-time snapshot are back. `/admin` is lazy, on paper, with chrome section tabs (D84: Overview, Projects, Media, About, Story, Insights, Game Design, Audit). Publish and the resource editors are the restored M3 admin. Profile phone and birthday (D46) in the admin and on the plain About page; their migration is local only (D28). Projects with a web build play in their page with a download counter (D54) | Game Design editors still read as placeholders; Insights board (D63, D64) seen locally: Overview Visitors, Health, Traffic and Journeys on local data, Funnel, Retention, Live and the per-visitor page on stubbed payloads; migration `20261208120000` applied to hosted; real-data check after deploy. Plain pages return at M6 |
| Legacy tree | Next.js site (v3) archived as a static export at `public/archive/v3/`; source removed; `pages.yml` deploys on push; the build writes the snapshot's name, contact and links into the archive copies (D46) | Delete kill-switch `public/sw.js` after old installs expire |
| Analytics | Consent banner and enforcement, journey and anonymous trackers, `src/analytics/track.ts` facade, allowlist equal to the database event list (D60); page view, gate, stage, jump, navigation, project, section, exit, preference and error events wired; visit place, network, browser, OS and optional Client Hints `device_model` (D62); privacy policy at `/privacy/` with a way to change the consent choice (D70) (`docs/features/analytics/README.md`) | Consent events (no database name), `project_play`, media, contact form and sign-in events from public code; migration `20261211120000_visitor_device_model` and `track-client-event` redeployed on hosted 2026-12-11; Client Hints after the next site deploy |
| Progression (`docs/features/progression/`) | Tables, `award_xp`, `delete_my_account`, pgTAP and zod schemas; rules, levels and daily cap in the build-time snapshot; guest XP with its pill and toast (experience and dark plain pages); `track-client-event` awards signed-in Experience sessions (deployed 2026-12-08); media and embed events feed the media and "Try it" rules; email-link sign-in from the XP sheet and `/sign-in/`, with a dock menu item; `/me/` with the quest log and account deletion; the sign-in and XP design (§ 6, D66, D67); the provider's name and picture in the account panel and across the admin (D71) | The XP pill on the ink plain pages; a custom SMTP for email links; `project_shared` (no share control, so "Share it" never awards); an award to a real account not yet seen on hosted; migration `20261208140000` (`owner_visitor_identities`) to apply on hosted |
| Audit log (D89, D90, `docs/features/admin/README.md`) | `/admin/audit`: trigger log of content, Game Design, visitor and owner tables joined with Media Activity; filters, field diff, revert, delete selected, older or all, CSV; Insights Journeys ticks visitors and deletes their visits or every visit; pgTAP and unit tests; checked in the browser on the local stack | Migrations `20261211140000_audit_log.sql` and `20261211150000_tracking_bulk_delete.sql` on hosted |
| Media Library (`docs/features/media-library/`, D73 to D83) | Phase 0 fix for the editor's "0 rows"; tables, usage view, RLS and pgTAP for the library; backfill script with dry run and reports; owner functions, purge function and daily job; the `/admin/media` explorer (browse, rename, new folder, preview, Used in) uploads (drop folders, resumable, thumbnails, duplicate and name checks); move, copy, trash with Undo, the Trash place and the snapshot leaving trashed media out; the asset picker in project and About forms, form uploads through the library, the project's Media panel; the Health place (quota, unused, broken, duplicates with Merge); version restore, share links with the public `/s/<token>` page; search and filters, stars, tags, Starred and Recent, shortcuts, the bulk bar, zip download, the command menu, Activity with CSV and notices; QA in the browser and review fixes; all on the local stack; hosted Edge Function `media` with `/purge` and `/share` (D83) | Older non-media migration history still diverges on hosted (full `db push` needs a separate repair) |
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
