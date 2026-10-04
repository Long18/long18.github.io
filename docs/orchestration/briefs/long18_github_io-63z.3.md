# Owner brief — long18_github_io-63z.3

Status: Draft

## Bead

`long18_github_io-63z.3` — Owner: GitHub token as publish function secret

## Steps

[m3-owner-runbook.md](../../operations/m3-owner-runbook.md) §3 and §4.

0. Agent check (no secrets): `VITE_SUPABASE_URL=https://puoxwtvjchihwjgnstpg.supabase.co pnpm m3:publish-preflight` — all CORS rows `ok`.

1. Create fine-grained PAT for `repository_dispatch` on `long18.github.io`.
2. Set `GITHUB_DISPATCH_TOKEN` on hosted `publish` function.
3. Set Actions secrets `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`.
4. Smoke: Publish site from admin → workflow `pages` runs → build uses live snapshot.
5. `bd close long18_github_io-63z.3 --reason "Publish smoke <date>"`

## Known gaps

- Token never belongs in the repo or `.env.local` committed paths.