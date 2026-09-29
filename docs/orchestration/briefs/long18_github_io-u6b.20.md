# Worker brief — long18_github_io-u6b.20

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
- Other workers run at the same time (director wiring: `src/engine/render/**`, `src/engine/stages/**`; content model: `supabase/**`, `src/content/**`). Touch only what you own. If `pnpm verify` fails only in files you do not own, wait 60 s, rerun once, then report naming them.
- Run `pnpm verify` with a watchdog: `perl -e 'alarm 600; exec @ARGV' pnpm verify`. Lint fails on any warning.
- Specs are in `/Users/long18/Desktop/Projects/Port` (read-only). This repo re-implements them clean and structured: one public thing per file, files under 200 lines, no hardcoded user-facing text, `src/engine/core/**` imports nothing outside core.
- Icons: reuse the app's existing icon (`public/favicon.ico`) if one is ever needed; never draw new ones.
- No new packages. Plain pages render with JavaScript off (pre-rendered); layout switching is progressive: without JS the default layout shows and query links switch it.
- Every string in en + vi. Icons from `runeicons-react` (D26).

## Bead

`long18_github_io-u6b.20` — Plain Works index: toolbar, filter chips, Showcase, Grid and Deck

## Goal

Spec: `/Users/long18/Desktop/Projects/Port/docs/features/projects/README.md` §3–§4, Port D13, D35, W17; prototype `/Users/long18/Desktop/Projects/Port/prototypes/plain/projects/index.html` (and its CSS/JS) for structure, spacing and behaviour; rules `docs/design/design-system/rules.md` §7–§9.
1. `src/plain/projects-index-page.tsx` → a toolbar with filter chips (category with counts), layout switch Showcase / Grid / Deck, choice kept in query params (`?layout=grid&cat=game`), a live-region result count.
2. Components under `src/plain/works/` (one per layout); Deck flips with an inert hidden face; Grid card shows a quick look on hover/focus if the prototype has it.
3. Pre-render: each layout must work as static HTML for the default; links for the others; `scripts/check-prerender.mjs` and the a11y suite stay green.

## Tests

Unit tests per layout (renderToString, both locales), query-param parsing, counts; `pnpm verify` passes; `perl -e 'alarm 420; exec @ARGV' pnpm test:a11y` passes.

## Owns

`src/plain/projects-index-page.tsx`, `src/plain/works/**`, `src/i18n/en.json`, `src/i18n/vi.json`, `src/styles/` (a new works CSS file only), `tests/plain/**` (works tests), `docs/features/projects/README.md` (plain index section).

## Report path

`/private/tmp/claude-502/-Users-long18-Desktop-Projects-long18-github-io/467ff289-5818-487b-8e06-b68f2fbffe61/scratchpad/long18_github_io-u6b.20.txt` — only there, not under docs/.

## Known gaps

- None recorded yet.
