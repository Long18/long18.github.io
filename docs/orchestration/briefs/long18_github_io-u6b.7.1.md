# Worker brief — long18_github_io-u6b.7.1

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
- One other worker runs at the same time (admin shell: `src/admin/**`, `src/components/ui/**`, `package.json`). Touch only what you own. If `pnpm verify` fails only in files you do not own, wait 60 s, rerun once, then report naming them.
- Run `pnpm verify` with a watchdog: `perl -e 'alarm 600; exec @ARGV' pnpm verify`. Lint fails on any warning.
- Specs are in `/Users/long18/Desktop/Projects/Port` (read-only). This repo re-implements them clean and structured: one public thing per file, files under 200 lines, no hardcoded user-facing text.

## Bead

`long18_github_io-u6b.7.1` — Plain project page: parts, facts panel, sections and non-media blocks

## Goal

Spec: `/Users/long18/Desktop/Projects/Port/docs/features/projects/project-page.md` §1–§4 and §6 rules 10–14, 17, 21. Prototype for structure and spacing: `/Users/long18/Desktop/Projects/Port/prototypes/plain/projects/heroic-defense.html` (and its CSS). Data: the nested sections/blocks/media u6b.19 put on each snapshot project (`src/content/snapshot/group-project-page.ts`, `snapshot-types.ts`); read them, do not change them.

1. `src/plain/project-page.tsx` becomes a thin page composing parts under `src/plain/project/`: back link (keeps `?layout=&cat=` via `src/plain/works/works-query.ts`), title block, section chips (anchor links to `#<slug>`), hero frame (16:9, reserved size), introduction beside the facts panel, sections, closing links (back + next project with its name and cover). Back link at top and bottom.
2. Facts panel §2: fixed order role, team (size then team_note), timeline, engine, technology, headline metric with its date; labels from `src/i18n`; "Coming soon" where marked; omitted when not applicable. No sections → one "The story" section saying "Coming soon".
3. Blocks: one component per kind — `text` (heading + Markdown paragraphs; reuse whatever Markdown rendering the repo already has, else paragraphs split on blank lines — no new package), `cards` (2/3/4 columns by count), `stats`, `quote`, `embed` (poster + link only, no iframe yet). `media` and `gallery` render a numbered figure placeholder with reserved width/height and caption — the media bead replaces it. Figures numbered through the page.
4. Section rail: plain anchors, one tick per section, on wide screens; works with scripts off (rule 21).
5. CSS in a new `src/styles/project-page.css` using existing tokens only.

## Tests

renderToString per part and per block kind in en and vi; facts order and omission; empty-sections fallback; figure numbering; back link keeps query. `pnpm verify` passes; `perl -e 'alarm 420; exec @ARGV' pnpm test:a11y` passes.

## Owns

`src/plain/project-page.tsx`, `src/plain/project/**` (new), `src/plain/project-links.tsx`, `src/styles/project-page.css` (new), `src/i18n/en.json`, `src/i18n/vi.json`, `tests/plain/**` (project page tests), `docs/features/projects/README.md` (project page section). Not `src/admin/**`, not `src/components/**`, not `package.json`.

## Report path

`/private/tmp/claude-502/-Users-long18--claude-spares-spare-qpSfHG/788f6e35-9727-4ddd-9ca8-bb0340fe7109/scratchpad/long18_github_io-u6b.7.1.txt` — only there, not under docs/.

## Known gaps

- None recorded yet.
