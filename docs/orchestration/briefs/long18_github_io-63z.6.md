# Worker brief — long18_github_io-63z.6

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
- One other worker edits `src/content/snapshot/`, `scripts/` and `package.json` at the same time; ignore them. No npm packages.
- Local only: you may run `supabase start` (pulls Docker images the first time), `supabase db reset`, `supabase test db`, `supabase stop`. Never `link`, `login`, `db push` or anything remote. Applying to a remote project needs the owner (bead 63z.2).
- Spec (read-only): `/Users/long18/Desktop/Projects/Port/docs/features/content/content-model.md` §1–§2 and `/Users/long18/Desktop/Projects/Port/docs/features/admin/README.md` §5. Column names and nullability must match `src/content/schema/*.ts` exactly (read them first); if the schema and the spec disagree, follow the schema and list it in NOTES.

## Bead

`long18_github_io-63z.6` — Migration 0001: content tables, RLS, owner check, media bucket

## Goal

`supabase/migrations/<timestamp>_content.sql`:
- Tables `profile`, `experience`, `education`, `skill`, `category`, `project`, `stage_content`, `site_text` (i18n columns as `jsonb`; enums for `skill.group`; `category.slug` and `project.slug` unique; `project.category_id` FK). No `project_section`/`block`/`media`.
- `private` schema (not exposed to the API): table `private.owner(user_id uuid primary key)`, function `private.is_owner()` (`security definer`, `stable`, fixed `search_path`), and a public RPC `public.is_owner()` that returns it for the admin guard.
- RLS enabled on every table. Anonymous and authenticated `select`: all rows on profile, experience, education, skill, site_text, stage_content; `published = true` on category and project. Insert/update/delete only when `private.is_owner()`.
- Storage bucket `media` (public read); insert/update/delete on its objects only when `private.is_owner()`.

`supabase/tests/content_rls.test.sql` (pgTAP): RLS on for every table; anon sees only published projects/categories; a signed-in non-owner cannot insert/update/delete; the owner can; `public.is_owner()` true/false accordingly. Use `set local role` and `request.jwt.claims` to impersonate.

Run `supabase start`, `supabase db reset`, `supabase test db` (report pass count), then `supabase stop`.

## Owns

`supabase/migrations/**`, `supabase/tests/**`, `docs/features/content/README.md` (Known gaps: not applied remotely; owner review in 63z.2).

## Report path

`/private/tmp/claude-502/-Users-long18-Desktop-Projects-long18-github-io/467ff289-5818-487b-8e06-b68f2fbffe61/scratchpad/long18_github_io-63z.6.txt` — only there, not under docs/. Add a METRICS line `- db-test: pass|fail (N)`.

## Known gaps

- None recorded yet.
