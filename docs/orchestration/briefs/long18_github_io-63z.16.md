# Worker brief — long18_github_io-63z.16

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
- No new packages. Reuse `src/admin/kit/` and Refine core hooks. Files ≤ 200 lines; strings in `src/admin/admin-text.ts`; hook-free `*View` + thin container. The admin never imports `src/engine`.
- Never call a remote Supabase project; tests stub the client.
- Spec (read-only): `/Users/long18/Desktop/Projects/Port/docs/features/admin/README.md` §1 (Overview row: content part only, not the visitors part), §4, §6. Prototype look: `/Users/long18/Desktop/Projects/Port/prototypes/admin/index.html`.

## Bead

`long18_github_io-63z.16` — Admin overview: counts, Coming soon report, Publish site

## Goal

Replace `src/admin/overview-page.tsx` content with:
1. Five count cards: projects (published / total), categories, experience, skills, site text keys.
2. **Coming soon** list: published records with empty fields (D46) — for projects check `summary`, `outcome`, `role`, `headline` English text and empty `links`; for profile the résumé (`resume_path` and `resume_url` both empty). Pure helper `emptyFields(table, row)` in `src/admin/overview/coming-soon.ts`. Each item names its empty fields and links to its section (`/admin/projects?tab=projects`, `/admin/about?tab=profile`).
3. **Publish site** button: `supabaseClient.functions.invoke('publish', { method: 'POST' })`; shows pending, then "Build requested at <time>" from `requestedAt`, or the error (403 → "Only the owner can publish"). One click at a time. Note in the UI that it shows the request, not the build result.

## Tests

`tests/admin/overview/coming-soon.test.ts` (every rule), `tests/admin/overview/*.test.tsx` views via `renderToString` (counts, empty list state, publish states idle/pending/done/error).

## Owns

`src/admin/overview-page.tsx`, `src/admin/overview/**`, `src/admin/admin-text.ts` (append overview strings), `tests/admin/overview/**`, `docs/features/admin/README.md` (status + Known gaps).

## Report path

`/private/tmp/claude-502/-Users-long18-Desktop-Projects-long18-github-io/467ff289-5818-487b-8e06-b68f2fbffe61/scratchpad/long18_github_io-63z.16.txt` — only there, not under docs/.

## Known gaps

- None recorded yet.
