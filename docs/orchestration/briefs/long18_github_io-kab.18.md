# Worker brief — long18_github_io-kab.18

Status: Draft

## Worker contract

- Do only the bead task named. Do not expand scope.
- Do not rethink architecture; follow `docs/foundation/architecture.md` and `CLAUDE.md`.
- Do not use thinking/reasoning mode. Execute → test → report.
- Report in exact STATUS/METRICS shape from `docs/orchestration/orchestrator-brief.md`.
- If blocked, stop and return ASK. Do not invent policy.
- Time limits: no single command runs longer than 10 minutes, and a whole task longer than 30 minutes. Do not download browsers, SDKs or other large binaries (`playwright install` included); use what is installed. If a command hits its limit, kill it, report `STATUS: fail` with the command and its last output, and ASK.
- Do not commit or push. Do not add packages unless the brief says so.
- Claim with `bd update <id> --claim`; close with `bd close <id>` only when acceptance passes.
- Other workers run in parallel: touch ONLY the files listed under "Owns".
- Other workers run at the same time (kab.16: `src/engine/render/passes/**`, `src/engine/render/scene-director*.ts`, `src/engine/render/renderer-host.ts`; kab.17: `src/engine/stages/stage-registry.ts`, `src/engine/render/attach-scene-runtime.ts`, `src/engine/stages/stage-data.ts`). Touch only what you own. If `pnpm verify` fails only in files you do not own, wait 60 s, rerun once, then report naming them.
- Run `pnpm verify` with a watchdog: `perl -e 'alarm 600; exec @ARGV' pnpm verify`. Lint fails on any warning.
- Specs are in `/Users/long18/Desktop/Projects/Port` (read-only). This repo re-implements them clean and structured: one public thing per file, files under 200 lines, no hardcoded user-facing text, `src/engine/core/**` imports nothing outside core.
- Icons: reuse the app's existing icon (`public/favicon.ico`) if one is ever needed; never draw new ones.
- No new packages. Panels never import `three`. Every string in `src/i18n/*.json` (en + vi).

## Bead

`long18_github_io-kab.18` — Explore interface: grid with quick-look card, deck on narrow

## Goal

Spec: `/Users/long18/Desktop/Projects/Port/docs/features/stages/05-explore.md` (all of it, especially §2, §4 and the card), `/Users/long18/Desktop/Projects/Port/docs/decisions.md` D35 (Stage 5: Grid tiles with the quick-look card on wide screens, the Deck on narrow), `/Users/long18/Desktop/Projects/Port/docs/features/projects/README.md` (layouts, card fields). The plain projects pages already show the same records (`src/plain/projects-index-page.tsx`, `src/plain/project-page.tsx`) — reuse their helpers (`src/plain/project-links.tsx`, `project-years.ts`) instead of duplicating.
1. `src/panels/explore/explore-grid.tsx`: tiles of all projects (from the snapshot) shown while Explore is the active stage; keyboard navigable (arrow keys move focus in the grid, Enter opens the card).
2. `src/panels/explore/explore-card.tsx`: quick-look card (title, years, role, summary, links, link to the project's plain page); close button and Escape; focus returns to the tile; `role="dialog"` with a label.
3. `src/panels/explore/explore-deck.tsx`: on narrow screens (< 48rem) a swipeable deck (pointer drag + previous/next buttons) instead of the grid.
4. Filters by category if the spec lists them (chips), else skip and say so.
5. Mount in `src/panels/stage-panels.tsx` for the explore stage only (replace its short intro slot if needed); nothing covers HUD controls (top row, hint, dock); state positions at 375px and 1280px in NOTES.

## Tests

`tests/panels/explore/`: grid renders every project in both locales; card opens/closes and Escape closes; deck shows one project with prev/next; keyboard focus order (renderToString + pure helpers for focus moves). `pnpm verify` passes and `perl -e 'alarm 360; exec @ARGV' pnpm test:a11y` passes.

## Owns

`src/panels/explore/**`, `src/panels/stage-panels.tsx` (explore slot only), `src/i18n/en.json`, `src/i18n/vi.json`, `tests/panels/explore/**`, `docs/features/projects/README.md` (Explore section).

## Report path

`/private/tmp/claude-502/-Users-long18-Desktop-Projects-long18-github-io/467ff289-5818-487b-8e06-b68f2fbffe61/scratchpad/long18_github_io-kab.18.txt` — only there, not under docs/.

## Known gaps

- None recorded yet.
