# Worker brief — long18_github_io-63z.15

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
- Spec (read-only): `/Users/long18/Desktop/Projects/Port/docs/features/admin/README.md` §1, §2, §3 and §3.6–§3.7. Prototype look only: `/Users/long18/Desktop/Projects/Port/prototypes/admin/story.html`.
- Files ≤ 200 lines; one public component per file; strings in `src/admin/story/story-text.ts` (English). Split each screen into a hook-free `*View` (props in, callbacks out) and a thin container, so views render in tests with `renderToString`.

## Bead

`long18_github_io-63z.15` — Admin Story: site text and stage content

## Goal

`src/admin/story/story-section.tsx` exports `StorySection`: a section page with tabs beside its title kept in the `?tab=` search param (a select on narrow screens). Tabs **Site text** (table of `site_text` keys with search; form edits the i18n value; new key in a dialog; key unique) and **Stage content** (rows grouped by `stage_id` using the stage ids from `src/content/stages.ts`; each row: slot, ref_table select among the content tables, ref_id picked from that table's records by title/name, sort with ↑ ↓).

Destructive actions ask through `ConfirmDialog`. New records open in a dialog with the same fields. Saving never publishes the site.

## Tests

`tests/admin/story/*.test.ts(x)`: pure helpers directly; each `*View` via `renderToString` (labels, empty state, a VI-missing marker on an i18n field).

## Owns

`src/admin/story/**`, `tests/admin/story/**`.

## Report path

`/private/tmp/claude-502/-Users-long18-Desktop-Projects-long18-github-io/467ff289-5818-487b-8e06-b68f2fbffe61/scratchpad/long18_github_io-63z.15.txt` — only there, not under docs/.

## Known gaps

- None recorded yet.
