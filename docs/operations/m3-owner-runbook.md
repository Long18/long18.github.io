# M3 owner runbook

Status: Draft

Closes beads `long18_github_io-63z.1`–`63z.3` and the M3 epic when every step has evidence. Agent work is already merged; nothing remote runs until you finish this list.

Project ref (received 2026-11-22): `puoxwtvjchihwjgnstpg` — URL `https://puoxwtvjchihwjgnstpg.supabase.co`.

Remote state (2026-11-23): **seven** migration records (adds `portfolio_seed_fixture` stub only — ignore for data); schema matches the table below; Edge Function **`publish` v1** (`verify_jwt` true). **Portfolio `seed.sql` loaded** via MCP `execute_sql` (`pnpm db:split-seed-remote` → `batch-00.sql` … `batch-08.sql` in one transaction; optional `pnpm db:seed-payloads` for JSON payloads). Counts: 1 profile, 32 projects, 32 skills, 39 `site_text`.

## 0. Guard — right Supabase account

On this machine the CLI may be logged into a **company** org. Before `link` or `db push`:

```bash
supabase login    # personal account for the portfolio project
node scripts/check-supabase-remote-ref.mjs
```

Exit `0` only when `puoxwtvjchihwjgnstpg` appears. Agents do not run `link` / `db push` here (see [local-supabase.md](local-supabase.md)).

## 1. Bead `63z.1` — owner email and Auth redirect

**Local vs remote Auth:** `.env.local` for day-to-day dev usually points at the **local** stack (`http://127.0.0.1:55321`). Magic links from `pnpm dev` then land in **Mailpit** (`http://127.0.0.1:55324`) and create users in **local** `auth.users` only — remote `puoxwtvjchihwjgnstpg` stays at **0** until you use one of the paths below.

| Path | When to use |
|---|---|
| **A — Dashboard Add user** (fastest) | Remote SQL / `private.owner` only — no dev env change |
| **B — Remote dev sign-in** | One `pnpm dev` with remote `VITE_SUPABASE_*` (see below) |
| **C — Production admin** | After Actions `VITE_SUPABASE_*` are set — `https://long18.github.io/admin` |

Remote one-shot dev (path B; anon key from Dashboard → API):

```bash
VITE_SUPABASE_URL=https://puoxwtvjchihwjgnstpg.supabase.co \
VITE_SUPABASE_ANON_KEY='<anon or publishable key>' \
pnpm dev --host 127.0.0.1 --port 5173
```

Then `/admin` emails go through Supabase Auth on the **personal** project. Shortcut: copy `.env.admin-remote.local.example` → `.env.admin-remote.local` (anon key), then `pnpm dev:admin-remote` → http://127.0.0.1:5174/admin (port **5174** avoids mixing with local-stack dev on 5173).

0. For Google and GitHub sign-in: in **Authentication → Sign In / Providers**, enable each provider and paste its OAuth client ID and secret. The callback URL for both providers is `https://puoxwtvjchihwjgnstpg.supabase.co/auth/v1/callback`. Then sign in once with each provider and add the resulting Auth user id to `private.owner` (step 3).
1. In the Supabase dashboard → **Authentication → URL configuration**, set **Site URL** to `https://long18.github.io` and add redirect URL `https://long18.github.io/admin` (and `http://localhost:5173/admin` for local dev if you use it). Do not leave Site URL on `http://localhost:5173`: when the `/admin` redirect is not on the allow list, the sign-in email link falls back to Site URL, so the owner gets a localhost link on prod. Check the email link after each change.
2. Sign in once on the **remote** project (paths A–C). Copy the Auth user UUID from [Users](https://supabase.com/dashboard/project/puoxwtvjchihwjgnstpg/auth/users).
3. After migration apply (step 2 below), run on the **remote** database:

```sql
insert into private.owner (user_id) values ('<your-auth-user-uuid>');
-- Template: `scripts/m3/owner-insert-owner.sql.example`
```

4. Tell the orchestrator the sign-in email (for bead notes only; not committed). Close `63z.1`.

## 2. Bead `63z.2` — review and apply migration 0001

1. Locally: `pnpm db:reset` and `pnpm db:test` — expect **PASS** (61 pgTAP assertions across 4 files as of 2026-11-23).
2. Read `supabase/migrations/20261122144443_content.sql` and notes on bead `63z.2` (search_path on `private.is_owner`, grants on `private` schema).
3. When satisfied: `supabase link --project-ref puoxwtvjchihwjgnstpg`, then:

```bash
pnpm db:push-remote
```

That runs `db:check-remote-ref`, `pnpm db:test`, and asks for `yes` before `supabase db push` (all migration files below, in filename order).

**Dashboard fallback** (when CLI login is stuck on the company account): run `pnpm db:plan-remote` for the file list, then paste each file into **SQL editor** in this order:

| Order | File | Role |
|---|---|---|
| 1 | `20261122144443_content.sql` | M3 tables, RLS, `private.owner` |
| 2 | `content_rls_policies` (repair migration) | RLS policies + media bucket if step 1 was truncated in SQL editor |
| 3 | `20261123120000_project_sections.sql` | Project sections/blocks/media |
| 4 | `20261123130000_progression.sql` | Progression (local draft tables) |
| 5 | `20261123140000_tracking.sql` | Analytics tracking (local draft) |
| 6 | `private_owner_rls` (repair migration) | Deny client access to `private.owner` |

4. Load seed data: `supabase db push` applies migrations + seed; or `pnpm db:split-seed-remote` → run `supabase/.seed-batches/batch-*.sql` in order via MCP `execute_sql` or Dashboard SQL (~76 KiB total). After load, with Actions anon key in env: `pnpm db:check-remote-seed` (expects 1 profile, 32 projects, 32 skills, 39 `site_text`).
5. Deploy Edge Functions: `supabase functions deploy publish-workflow` (or Dashboard). **Already deployed** 2026-11-23 if you used MCP; redeploy after code changes.
6. Close `63z.2` when remote schema matches the list above and seed is loaded (or you accept empty admin until seed).

Before pushing, run `pnpm m3:pre-push-check` (local `pages.yml`, no legacy `deploy.yml`, publish→snapshot contract, commits ahead). After push, `pnpm m3:post-push-check`.

## 3. Bead `63z.3` — GitHub dispatch token on `publish-workflow`

0. Preflight (no PAT yet): `VITE_SUPABASE_URL=https://puoxwtvjchihwjgnstpg.supabase.co pnpm m3:publish-preflight` — expects three CORS rows `ok`.

1. Create a fine-grained GitHub PAT limited to this repository with **Contents** read and **Metadata** read, and permission to trigger `repository_dispatch` (or classic PAT with `repo` scope if you accept broader scope).
2. Supabase dashboard → Edge Functions → `publish-workflow` → secrets: set `GITHUB_DISPATCH_TOKEN` to that token.
3. Set `GITHUB_REPOSITORY` secret if the function expects owner/repo (see `supabase/functions/publish-workflow/handler.ts`).
4. Local smoke: `supabase functions serve publish-workflow --env-file .env.local.functions` and POST with owner JWT; expect `202` and a workflow run on GitHub.
5. Close `63z.3`.

## 4. GitHub Actions secrets (snapshot on deploy)

In the repo → **Settings → Secrets and variables → Actions**:

| Secret | Value |
|---|---|
| `VITE_SUPABASE_URL` | `https://puoxwtvjchihwjgnstpg.supabase.co` |
| `VITE_SUPABASE_ANON_KEY` | Dashboard → **Project Settings → API** → `anon` `public` key (legacy JWT or publishable `sb_publishable_…`; never commit) |

Optional: `SUPABASE_SERVICE_ROLE_KEY` only if a future preview build needs it — never prefix with `VITE_`.

Until these exist, `pages.yml` logs `source=fixture` and ships fixture content.

## 5. Close epic `63z`

**Done when:** you edit a published row in `/admin`, click **Publish site**, the Actions workflow completes, and the change appears on `https://long18.github.io` after deploy.

## Known gaps

- Vietnamese content gaps in the fixture remain until filled in admin (`check-i18n` warnings).
- Project editor (sections/blocks/media) is a later epic; M3 admin covers list/basic forms only.