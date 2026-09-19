# Worker brief — long18_github_io-1cz.5

Status: Draft

## Worker contract

- Do only the bead task named. Do not expand scope.
- Do not rethink architecture; follow `docs/foundation/architecture.md` and `CLAUDE.md`.
- Do not use thinking/reasoning mode. Execute → test → report.
- Report in exact STATUS/METRICS shape from `docs/orchestration/orchestrator-brief.md`.
- If blocked, stop and return ASK. Do not invent policy.
- Do not commit or push. Do not add packages unless the brief says so.
- Claim with `bd update <id> --claim`; close with `bd close <id>` only when acceptance passes.
- Other workers run in parallel: touch ONLY the files listed under "Owns".
- One other worker builds the other plain page under `src/plain/` at the same time. Touch only what you own. Do NOT edit `src/i18n/*.json`, `plain-layout.tsx` or `routes.ts`: reuse the existing `plain.*` keys and routes; if a key is missing, use the closest existing one and list the missing key in NOTES.
- No new packages. Server-renderable React only (no browser hooks, no engine, no Refine). Read `src/plain/home-page.tsx`, `plain-layout.tsx`, `routes.ts` and `ContentSnapshot` first and follow their pattern. Files ≤ 200 lines; one public component per file.
- Coming soon (D46, Port `/Users/long18/Desktop/Projects/Port/docs/features/content/content-model.md` §1.2): an empty text field shows `plain.comingSoon` muted in its place; an empty link shows a disabled button labelled with the store name and Coming soon; never hide the field.
- Spec (read-only): `/Users/long18/Desktop/Projects/Port/docs/features/projects/README.md` §1–§2 and `/Users/long18/Desktop/Projects/Port/docs/features/content/content-model.md` §1. Look only: `/Users/long18/Desktop/Projects/Port/prototypes/plain/projects/index.html` and one project page in that folder.

## Bead

`long18_github_io-1cz.5` — Plain projects index and project pages

## Goal

`src/plain/projects-index-page.tsx`: heading, projects grouped by category in category `sort` order, each with title, headline, years and a link to its page; featured marked. `src/plain/project-page.tsx`: title, headline, category, engine, years, team (size + note), role, summary, outcome, highlights (title + text), tech, links (store, site, source, video) with Coming soon rules, back link to the index. A pure helper `projectYears(project)`.

## Tests

`tests/plain/projects-pages.test.tsx` via `renderToString` with `loadSnapshot('en')` and a snapshot with empty fields: one `h1`, headings in order, links from `routes.ts`, Coming soon rendering, Vietnamese labels with `loadSnapshot('vi')`.

## Owns

`src/plain/projects-index-page.tsx`, `src/plain/project-page.tsx`, any `src/plain/project-*.tsx` parts, `tests/plain/projects-pages.test.tsx`.

## Report path

`/private/tmp/claude-502/-Users-long18-Desktop-Projects-long18-github-io/467ff289-5818-487b-8e06-b68f2fbffe61/scratchpad/long18_github_io-1cz.5.txt` — only there, not under docs/.

## Known gaps

- None recorded yet.
