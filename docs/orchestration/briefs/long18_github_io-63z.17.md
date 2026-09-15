# Worker brief — long18_github_io-63z.17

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
- No new packages: use `@refinedev/core` hooks (`useForm`, `useTable`), React, Tailwind (same look as `src/admin/admin-top-bar.tsx`), zod. No shadcn, no react-hook-form.
- Spec (read-only): `/Users/long18/Desktop/Projects/Port/docs/features/admin/README.md` §1 (list and detail, dialogs, density not needed yet) and §3 (shared resource behaviour). Prototype look only: `/Users/long18/Desktop/Projects/Port/prototypes/admin/about.html`, `projects.html`.
- Files ≤ 200 lines; one public component per file; all strings in `src/admin/admin-text.ts` (English). The admin never imports `src/engine`.

## Bead

`long18_github_io-63z.17` — Admin form kit shared by every resource

## Goal

`src/admin/kit/`:
- `i18n-text-input.tsx`: English and Vietnamese side by side for an `{ en, vi? }` value; English required marker; an empty Vietnamese side is visibly marked ("VI missing"); single-line and multiline variants.
- `i18n-text-array-input.tsx` and `text-array-input.tsx`: rows with ✕ remove, ↑ ↓ move, "Add …", optional max.
- `month-input.tsx`: `YYYY-MM` ↔ `YYYY-MM-01` date column; empty end reads "present".
- `field.tsx`: label, control, error under it.
- `resource-table.tsx`: columns config, text search, sortable headers cycling asc → desc → off (back to page 1), rows per page 10/25/50, "Page x of y", prev/next, result count, "Nothing matches.", row click → `onSelect(id)`. Pure helpers (`nextSort`, `filterRows`, `pageRows`) in `resource-table-state.ts`.
- `list-detail-layout.tsx`: list with the detail beside it from 80rem and below it on narrow screens, close button; nothing shown until a row is chosen.
- `confirm-dialog.tsx`: native `<dialog>` with Cancel / Confirm.
- `use-zod-form.ts`: wraps Refine `useForm` for a resource + a zod schema: holds draft values, `setField`, `errors` keyed by path from `safeParse`, `save()` only when valid, `discard()` restores saved values.

## Tests

`tests/admin/kit/*.test.ts(x)`: table state helpers (sort cycle, filter, paging bounds), month conversion, zod error mapping, `renderToString` of the i18n input showing the VI-missing marker.

## Owns

`src/admin/kit/**`, `src/admin/admin-text.ts` (append kit strings only), `tests/admin/kit/**`, `docs/features/admin/README.md` (status + Known gaps, e.g. no drag reorder, no density switch, no shadcn).

## Report path

`/private/tmp/claude-502/-Users-long18-Desktop-Projects-long18-github-io/467ff289-5818-487b-8e06-b68f2fbffe61/scratchpad/long18_github_io-63z.17.txt` — only there, not under docs/.

## Known gaps

- None recorded yet.
