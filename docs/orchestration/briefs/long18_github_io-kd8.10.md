# Worker brief — long18_github_io-kd8.10

Status: Done

## Contract

- Do only this bead. Do not commit or push. Do not touch `src/engine`, `src/admin`, `src/app`, `public/archive`, or `supabase`.
- Files you may edit: `src/plain/**`, `src/styles/works.css`, `src/styles/project-page.css`, `src/styles/project-page/**`, `tests/plain/**`, the status line of `docs/features/projects/README.md`.
- One public component per file. Split any file that would pass 200 lines.
- Content comes from `ContentSnapshot` only. No hardcoded project titles.
- English and `/vi/` paths already exist in `listPages`.
- Report in the shape at the bottom. Nothing longer.

## Goal

`/projects/` and `/projects/:slug/` (and `/vi/...`) still render the stub branches in `src/plain/plain-document.tsx`. Replace those two branches with real pages.

## Read first

- `docs/features/projects/README.md` (Plain Works index and Plain project page)
- Port (read-only): `/Users/long18/Desktop/Projects/Port/prototypes/plain/projects/index.html` and `amakara.html`
- Existing types: `src/content/snapshot/snapshot-types.ts`, `src/plain/plain-page-list.ts`, `src/plain/plain-screen.tsx`

## Build

- `src/plain/projects-index-page.tsx` and layout parts under `src/plain/works/` if needed: category chips with counts, layout query `?layout=` (showcase, grid, deck) and `?cat=`. Links must work without JavaScript (full navigation).
- `src/plain/project-page.tsx` and parts under `src/plain/project/`: hero, summary, sections and blocks already on the snapshot (`text` body, headings). Omit block kinds the snapshot type does not carry. No "coming soon" filler for fields that simply are not in the type.
- `PlainDocument` calls these components for `projects` and `project`. Keep about and versions as they are.
- Styles live in the CSS files named above and are imported by the pages. Reuse existing plain class patterns if `src/styles` already has a plain sheet.

## Check

`pnpm exec vitest run tests/plain` (add a test if none covers the index and a project page). Do not run `pnpm verify`.

## Known gaps

- Query filters on the static host need JavaScript. Layout names were allowed to stay outside `src/i18n`.
