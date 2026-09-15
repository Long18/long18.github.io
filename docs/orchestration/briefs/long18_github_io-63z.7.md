# Worker brief — long18_github_io-63z.7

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
- One other worker edits `src/main.tsx`, `src/admin/`, `package.json` and `vite.config.ts` at the same time; ignore them. No npm packages.
- Local only: `supabase start`, `supabase db reset`, `supabase test db`, `supabase stop` for THIS repo (ports 553xx). Never stop or touch another project's containers. Never `link`, `login`, `db push`.
- Spec (read-only): `/Users/long18/Desktop/Projects/Port/docs/features/content/migration.md` (what moves, corrections in §3), `/Users/long18/Desktop/Projects/Port/docs/features/content/project-catalog.md` (project facts and draft summaries). Column names: `src/content/schema/*.ts` and `supabase/migrations/*.sql`.

## Bead

`long18_github_io-63z.7` — Seed content from the old portfolio

## Goal

1. Read the legacy data from git history (read-only): `git show adb8e27:src/data/personal.ts`, `experience.ts`, `skills.ts`, `portfolio-data.json` (`git ls-tree -r --name-only adb8e27 src/data` lists them).
2. Write `supabase/seed.sql` in English: one `profile`, experience + education rows, skills (prune to ≤ 40, mark ~7 `featured`), categories Game, App, Web, Tool (published), projects from `portfolio-data.json` and `project-catalog.md` mapped to categories with the §3 corrections (Mugen Horror June–November 2023; Heroic Defense `com.hd.heroic.defense`), `metrics.downloads` fallbacks from old download strings, `published = true` for projects with a summary, `featured` per catalog. Vietnamese only where the catalog already has it. Use fixed UUIDs so the seed is stable. Contact details only as on the old site. No API keys or secrets from the old code.
3. Run `supabase start`, `supabase db reset` (applies migration + seed), `supabase test db` (must still pass), then the snapshot against local: `VITE_SUPABASE_URL=http://127.0.0.1:55321 VITE_SUPABASE_ANON_KEY=<anon key from supabase status> pnpm content:snapshot` must print `source=supabase` and succeed (every row parses). Then `supabase stop`. Do not commit the generated snapshot.

## Owns

`supabase/seed.sql`, `docs/features/content/README.md` (Known gaps: what was pruned, what still needs Vietnamese).

## Report path

`/private/tmp/claude-502/-Users-long18-Desktop-Projects-long18-github-io/467ff289-5818-487b-8e06-b68f2fbffe61/scratchpad/long18_github_io-63z.7.txt` — only there, not under docs/. Add METRICS lines `- db-test` and `- snapshot-local: pass|fail (project count)`.

## Known gaps

- None recorded yet.
