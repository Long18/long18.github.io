# Worker brief — long18_github_io-63z.14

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
- Two other workers build the other admin sections at the same time under `src/admin/<their section>/`. Touch only what you own. Do NOT edit `admin-app.tsx`, `admin-top-bar.tsx`, `admin-text.ts` or `src/admin/kit/**`; the orchestrator wires your section. If the kit lacks something, build it locally in your folder and say so in NOTES.
- No new packages. Build every list and form from `src/admin/kit/` (read it first: `ResourceTable`, `ListDetailLayout`, `Field`, `I18nTextInput`, `I18nTextArrayInput`, `TextArrayInput`, `MonthInput`, `ConfirmDialog`, `useZodForm`) and Refine core hooks (`useList`, `useCreate`, `useUpdate`, `useDelete`, `useUpdateMany`). Validate with the zod schemas in `src/content/schema/` — the same ones the snapshot build uses.
- Spec (read-only): `/Users/long18/Desktop/Projects/Port/docs/features/admin/README.md` §1, §2, §3 and §3.2. Prototype look only: `/Users/long18/Desktop/Projects/Port/prototypes/admin/projects.html`.
- Files ≤ 200 lines; one public component per file; strings in `src/admin/projects/projects-text.ts` (English). Split each screen into a hook-free `*View` (props in, callbacks out) and a thin container, so views render in tests with `renderToString`.

## Bead

`long18_github_io-63z.14` — Admin Projects list and categories

## Goal

`src/admin/projects/projects-section.tsx` exports `ProjectsSection`: a section page with tabs beside its title kept in the `?tab=` search param (a select on narrow screens). Tabs **Projects** (table: #, title, category, year, published, featured; search + category filter chips; sortable #, title, category, year; a **Reorder** mode that shows every row on one page with ↑ ↓, a count of moved rows, Cancel / Save order writing `sort` via `useUpdateMany`; selecting a row opens a form for the basic project fields — slug, title, i18n headline/role/summary/outcome/team_note, category select, engine, months, team_size, tech, links, featured, published; highlights as up to four title+text rows; metrics edited as raw JSON validated by the schema; no sections/blocks/media), **Categories** (table + form: slug, i18n label, sort, published; unpublish before delete).

Destructive actions ask through `ConfirmDialog`. New records open in a dialog with the same fields. Saving never publishes the site.

## Tests

`tests/admin/projects/*.test.ts(x)`: pure helpers directly; each `*View` via `renderToString` (labels, empty state, a VI-missing marker on an i18n field).

## Owns

`src/admin/projects/**`, `tests/admin/projects/**`.

## Report path

`/private/tmp/claude-502/-Users-long18-Desktop-Projects-long18-github-io/467ff289-5818-487b-8e06-b68f2fbffe61/scratchpad/long18_github_io-63z.14.txt` — only there, not under docs/.

## Known gaps

- None recorded yet.
