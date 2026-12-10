# Local Supabase

Status: In progress

Use the Homebrew `supabase` CLI and Docker for a local Postgres stack. This scaffold does not link a cloud project: do not run `supabase link` or `supabase login` for routine local work.

## Prerequisites

- Docker Desktop (or compatible runtime) running
- `supabase` CLI on `PATH` (Homebrew `supabase` formula)

## Commands

From the repository root, use the `package.json` scripts:

| Script | CLI | Purpose |
|---|---|---|
| `pnpm db:start` | `supabase start` | Start local API, Auth, Storage, and Postgres |
| `pnpm db:stop` | `supabase stop` | Stop local containers |
| `pnpm db:reset` | `supabase db reset` | Recreate DB from migrations under `supabase/migrations/` |
| `pnpm db:test` | `supabase test db` | Run SQL tests under `supabase/tests/` |
| `pnpm db:seed-visitors` | `node scripts/seed-local-visitors.mjs` | Idempotent sample visitors for admin Insights and Game Design (local stack only) |

`pnpm verify` does not start or test Supabase. Run database commands only when you need local data or migrations.

After `db:start`, the CLI prints local URLs and keys. Use those for admin and integration work; production publish still uses the GitHub Actions build snapshot (see [deployment.md](deployment.md)).

## Admin against the local stack

1. Start the stack: `pnpm db:start` (API on port **55321**).
2. Create `.env.local` in the repo root (gitignored). Set:
   - `VITE_SUPABASE_URL` — from `supabase status` (typically `http://127.0.0.1:55321`)
   - `VITE_SUPABASE_ANON_KEY` — the anon key from the same output
3. Run the app: `pnpm dev`, open `/admin/sign-in`. Magic-link emails appear in the local Inbucket UI at **http://127.0.0.1:55324** (port from `supabase/config.toml` `[inbucket]`).
4. After you sign in once, copy your user id from the Auth user record (Studio on port **55323** or the database). Grant owner access:

```sql
insert into private.owner (user_id) values ('<your-auth-user-uuid>');
```

Requires the `private.owner` table and `is_owner()` RPC from migrations (bead `long18_github_io-63z.6`). Until then, `check` treats every signed-in user as not owner.

### Sign in without mail (local only)

When `VITE_SUPABASE_URL` is `http://127.0.0.1` or `http://localhost` (any port), `/admin/sign-in` also shows **Sign in on this machine**. It posts to the dev-only route `/__local-owner-session` (`scripts/vite/local-owner-plugin.mjs`, registered for `pnpm dev` only), which calls `auth/v1/admin/generate_link` and `auth/v1/verify` on the local stack and hands the session to the browser. No email is sent. The owner check still applies: the account must be in `private.owner`.

Add to `.env.local` (server-only, no `VITE_` prefix):

- `SUPABASE_SERVICE_ROLE_KEY` — the **JWT** `SERVICE_ROLE_KEY` from `supabase status` (starts with `eyJ`). Do not use `SECRET_KEY` / `sb_secret_…`: Auth Admin (`generate_link`) answers `This endpoint requires a valid Bearer token` with that secret. If `.env.local` only has `sb_secret_…`, the Vite plugin falls back to `supabase status` for the JWT.
- `LOCAL_OWNER_EMAIL` — the owner's address

If the email is missing the route answers 400 naming it. For any non-loopback URL the route answers 404 and the button is hidden. Do not put the service role key in a `VITE_` variable: those ship to the browser.

Do not commit `.env.local`.

## Edge Function `track-client-event` (local)

1. Stack up: `pnpm db:start` (Edge Runtime serves functions from `supabase/functions/`).
2. `config.toml` sets `[functions.track-client-event] verify_jwt = false` for browser POSTs without a JWT.
3. If the browser shows repeated `503` on `…/track-client-event`, restart the stack (`pnpm db:stop` && `pnpm db:start`) after pulling config changes. Dev still logs `[Analytics]` and pauses HTTP after the first failure.

## Edge Function `publish-workflow` (local)

Plain handler logic lives in `supabase/functions/publish-workflow/handler.ts` (unit-tested with Vitest). The Deno entry is `supabase/functions/publish-workflow/index.ts`.

1. Ensure the stack is up: `pnpm db:start`.
2. Optional: point GitHub at a local mock instead of the real API — set `GITHUB_API_URL=http://host.docker.internal:<port>` in a scratch env file (never commit). Set `GITHUB_DISPATCH_TOKEN` to any test value the mock expects.
3. Serve one function:

```bash
supabase functions serve publish-workflow --env-file /path/to/publish-local.env
```

The CLI prints the local functions URL (typically port **55321** under `/functions/v1/publish-workflow`). `supabase/config.toml` sets `[functions.publish-workflow] verify_jwt = true`, so calls need `Authorization: Bearer <access_token>` and `apikey: <anon key>` like other authenticated routes.

4. Owner test: insert your user id into `private.owner`, sign in via admin, POST with your session access token (expect `202`). A non-owner or missing token should get `403` / `401` respectively.

Routing: do not match the request path with the `/functions/v1` prefix; the hosted gateway strips it, so `GET …/status` fell through to the publish handler and answered `405`. `publishRoute` in `handler.ts` accepts both forms.

5. Stop `supabase functions serve` when finished; leave `pnpm db:start` running if you still need the database.

Production secrets and deploy use the hosted project (see [deployment.md](deployment.md) §3); do not run `supabase functions deploy` or `secrets set` against a remote from this repo unless the owner explicitly asks.

## Layout

| Path | Role |
|---|---|
| `supabase/config.toml` | Local project id and service ports (`project_id = "long18-portfolio"`) |
| `supabase/migrations/` | Versioned schema |
| `supabase/functions/publish-workflow/` | Owner-only GitHub `repository_dispatch` trigger (POST) and run status (GET `/status`) |
| `supabase/tests/` | `supabase test db` fixtures |
| `supabase/.gitignore` | Ignores `.branches`, `.temp`, and local env files from the CLI |

## Ports

This project runs on 553xx (API 55321, database 55322, Studio 55323) so it can run beside other local Supabase projects on the default 543xx.

- This repository uses the owner's **personal** Supabase project (`puoxwtvjchihwjgnstpg`). The same machine also runs the owner's **company** Supabase. Do not run `supabase login`, `link`, `db push` or any `projects` command from here, and check the project ref before any remote action: a wrong account writes portfolio tables into company infrastructure.
- Do not stop another project's stack to free a port: that kills someone else's running database. Change this project's ports in `supabase/config.toml` instead.

## Known gaps

- CI does not run `pnpm db:test` or integration tests against `supabase functions serve`; those are local Docker only.
- Hosted project secrets (`GITHUB_DISPATCH_TOKEN`, etc.) are not set in cloud yet (owner action; see [deployment.md](deployment.md)).