# M3 owner runbook

Status: Draft

Closes beads `long18_github_io-63z.1`–`63z.3` and the M3 epic when every step has evidence. Agent work is already merged; nothing remote runs until you finish this list.

Project ref (received 2026-11-22): `puoxwtvjchihwjgnstpg` — URL `https://puoxwtvjchihwjgnstpg.supabase.co`.

Remote state (2026-11-23): personal project MCP shows **no migrations and no tables** until you push.

## 0. Guard — right Supabase account

On this machine the CLI may be logged into a **company** org. Before `link` or `db push`:

```bash
supabase login    # personal account for the portfolio project
node scripts/check-supabase-remote-ref.mjs
```

Exit `0` only when `puoxwtvjchihwjgnstpg` appears. Agents do not run `link` / `db push` here (see [local-supabase.md](local-supabase.md)).

## 1. Bead `63z.1` — owner email and Auth redirect

1. In the Supabase dashboard → **Authentication → URL configuration**, add redirect URL `https://long18.github.io/admin` (and `http://localhost:5173/admin` for local dev if you use it).
2. Sign in once on production or local stack. Copy the Auth user UUID.
3. After migration apply (step 2 below), run on the **remote** database:

```sql
insert into private.owner (user_id) values ('<your-auth-user-uuid>');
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
| 2 | `20261123120000_project_sections.sql` | Project sections/blocks/media |
| 3 | `20261123130000_progression.sql` | Progression (local draft tables) |
| 4 | `20261123140000_tracking.sql` | Analytics tracking (local draft) |

4. Load seed data: `supabase db push` applies migrations + seed; via dashboard, run `supabase/seed.sql` after schema (large — prefer CLI push).
5. Deploy Edge Functions: `supabase functions deploy publish` (or Dashboard). Remote currently has **no** functions until you deploy.
6. Close `63z.2` when remote migrations list matches the four files above.

## 3. Bead `63z.3` — GitHub dispatch token on `publish`

1. Create a fine-grained GitHub PAT limited to this repository with **Contents** read and **Metadata** read, and permission to trigger `repository_dispatch` (or classic PAT with `repo` scope if you accept broader scope).
2. Supabase dashboard → Edge Functions → `publish` → secrets: set `GITHUB_DISPATCH_TOKEN` to that token.
3. Set `GITHUB_REPOSITORY` secret if the function expects owner/repo (see `supabase/functions/publish/handler.ts`).
4. Local smoke: `supabase functions serve publish --env-file .env.local.functions` and POST with owner JWT; expect `202` and a workflow run on GitHub.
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