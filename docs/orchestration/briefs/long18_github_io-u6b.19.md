# Worker brief — long18_github_io-u6b.19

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
- Other workers run at the same time (director wiring: `src/engine/render/**`, `src/engine/stages/**`; Works index: `src/plain/projects-index*`, `src/plain/works/**`). Touch only what you own. If `pnpm verify` fails only in files you do not own, wait 60 s, rerun once, then report naming them.
- Run `pnpm verify` with a watchdog: `perl -e 'alarm 600; exec @ARGV' pnpm verify`. Lint fails on any warning.
- Specs are in `/Users/long18/Desktop/Projects/Port` (read-only). This repo re-implements them clean and structured: one public thing per file, files under 200 lines, no hardcoded user-facing text, `src/engine/core/**` imports nothing outside core.
- Icons: reuse the app's existing icon (`public/favicon.ico`) if one is ever needed; never draw new ones.
- **D28: local only.** Write a new migration file and run it only on this repo's local stack (`pnpm db:start` / `pnpm db:reset`, project `long18-portfolio`, ports 553xx). Never run `supabase link`, `login`, `db push` or any remote/projects command; never stop or touch other local stacks (another, company stack may be running). Do not edit the applied migration `supabase/migrations/20261122144443_content.sql`.
- No new packages.

## Bead

`long18_github_io-u6b.19` — Project sections, blocks and media: local migration, schemas and snapshot

## Goal

Spec: `/Users/long18/Desktop/Projects/Port/docs/features/content/content-model.md` §1 (project_section, project_block, project_media: columns, order, kinds, i18n), §1.2 (cover/poster "Coming soon" token poster), `/Users/long18/Desktop/Projects/Port/docs/features/projects/project-page.md` (what the page needs), Port D50 limits.
1. New migration `supabase/migrations/<timestamp>_project_sections.sql`: the three tables, FKs to project, sort order, RLS mirroring the existing content tables (public read of published, owner write via `private.is_owner()`), storage paths in the existing `media` bucket.
2. pgTAP tests beside the existing ones (`supabase/tests/`): RLS read/write for anon vs owner; run with the local stack.
3. Seed a few sections/blocks for 2 featured projects (`supabase/seed.sql`) and the fixture (`src/content/snapshot/fixture.ts`).
4. zod schemas in `src/content/schema/` and the snapshot build (`src/content/snapshot/build-snapshot.ts`, `scripts/build-content-snapshot.mjs` fetch list) so the snapshot carries sections per project.
5. `docs/features/content/README.md`: tables, and a Known gap "not applied remotely; owner approval (D28)".

## Tests

pgTAP passes locally (`supabase test db` or the repo's script); unit tests for schemas and snapshot grouping; `pnpm verify` passes.

## Owns

`supabase/migrations/<new>`, `supabase/tests/**`, `supabase/seed.sql`, `src/content/schema/**`, `src/content/snapshot/**`, `scripts/build-content-snapshot.mjs`, matching tests, `docs/features/content/README.md`.

## Report path

`/private/tmp/claude-502/-Users-long18-Desktop-Projects-long18-github-io/467ff289-5818-487b-8e06-b68f2fbffe61/scratchpad/long18_github_io-u6b.19.txt` — only there, not under docs/.

## Known gaps

- None recorded yet.
