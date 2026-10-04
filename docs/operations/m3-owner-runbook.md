# M3 owner runbook

Status: Draft

Closes beads `long18_github_io-63z.1`–`63z.3` and the M3 epic when every step has evidence. Agent work is already merged; nothing remote runs until you finish this list.

Project ref (received 2026-11-22): `puoxwtvjchihwjgnstpg` — URL `https://puoxwtvjchihwjgnstpg.supabase.co`.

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
3. When satisfied: `supabase link --project-ref puoxwtvjchihwjgnstpg`, then `supabase db push` (or apply the same migration in the dashboard SQL editor).
4. Apply `supabase/migrations/20261123120000_project_sections.sql` the same way if not included in push.
5. Re-run seed or migrate content in admin. Close `63z.2`.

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
| `VITE_SUPABASE_ANON_KEY` | Anon key from Supabase API settings |

Optional: `SUPABASE_SERVICE_ROLE_KEY` only if a future preview build needs it — never prefix with `VITE_`.

Until these exist, `pages.yml` logs `source=fixture` and ships fixture content.

## 5. Close epic `63z`

**Done when:** you edit a published row in `/admin`, click **Publish site**, the Actions workflow completes, and the change appears on `https://long18.github.io` after deploy.

## Known gaps

- Vietnamese content gaps in the fixture remain until filled in admin (`check-i18n` warnings).
- Project editor (sections/blocks/media) is a later epic; M3 admin covers list/basic forms only.