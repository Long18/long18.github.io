# Worker brief — long18_github_io-63z.10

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
- No npm packages. Deno is not installed; the Edge runtime runs inside this repo's local Supabase stack (`supabase functions serve`).
- Local only, this repo's stack (project_id `long18-portfolio`, ports 553xx). The machine also runs the owner's company Supabase: never `supabase login`, `link`, `functions deploy`, `secrets set` against a remote, never stop other stacks. Never call the real GitHub API; use a local mock.
- Spec (read-only): `/Users/long18/Desktop/Projects/Port/docs/features/admin/README.md` §6 (read "Vercel deploy hook" as GitHub `repository_dispatch`, decision D13 in `docs/decisions.md`).

## Bead

`long18_github_io-63z.10` — publish Edge Function triggers a GitHub rebuild

## Goal

1. `supabase/functions/publish/handler.ts` — plain TypeScript, no Deno or npm imports: `handlePublish(req, deps)` where `deps = { isOwner(authHeader): Promise<boolean>, dispatch(): Promise<Response>, now(): Date }`. Rules: `OPTIONS` → CORS preflight; non-POST → 405; no `Authorization` → 401; not owner → 403; dispatch non-2xx → 502 with the status (never echo the token); success → 202 `{ requestedAt }`. CORS allows the site origins (`https://long18.github.io`, `http://localhost:5173`).
2. `supabase/functions/publish/index.ts` — Deno entry: builds `deps` with `createClient` (`npm:@supabase/supabase-js@2`) from `SUPABASE_URL`/`SUPABASE_ANON_KEY` and the caller's `Authorization` header, `rpc('is_owner')`; dispatch = `fetch(${GITHUB_API_URL ?? 'https://api.github.com'}/repos/${GITHUB_REPOSITORY}/dispatches`, POST `{ event_type: 'publish' }`, `Authorization: Bearer ${GITHUB_DISPATCH_TOKEN}`)`. `GITHUB_REPOSITORY` defaults to `Long18/long18.github.io`.
3. `supabase/config.toml`: `[functions.publish] verify_jwt = true`.
4. `tests/functions/publish-handler.test.ts` (vitest imports `handler.ts` directly): every rule above, token never in a response body.
5. Local check: `supabase start`; a tiny Node mock GitHub server on a free port recording requests; `supabase functions serve publish --env-file <scratch env with GITHUB_DISPATCH_TOKEN=test-token and GITHUB_API_URL=http://host.docker.internal:<port>>`; call it with no token (401), with a signed-in non-owner (403) and the owner (202, mock saw `event_type: publish` and the bearer). Get sessions by creating local users with the service role key from `supabase status` and `private.owner` via `docker exec supabase_db_long18-portfolio psql`. Then stop the mock and `supabase functions serve` (leave the stack running).
6. `docs/operations/deployment.md` §2 step 5 and Known gaps; `docs/operations/local-supabase.md` (how to serve the function locally).

## Owns

`supabase/functions/**`, `supabase/config.toml` (functions section only), `tests/functions/**`, `docs/operations/deployment.md`, `docs/operations/local-supabase.md`.

## Report path

`/private/tmp/claude-502/-Users-long18-Desktop-Projects-long18-github-io/467ff289-5818-487b-8e06-b68f2fbffe61/scratchpad/long18_github_io-63z.10.txt` — only there, not under docs/. Add METRICS line `- local-function: pass|fail (401/403/202)`.

## Known gaps

- None recorded yet.
