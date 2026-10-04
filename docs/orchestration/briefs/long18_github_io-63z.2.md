# Owner brief — long18_github_io-63z.2

Status: Draft

## Bead

`long18_github_io-63z.2` — Owner: approve schema and RLS before remote apply

## Agent evidence (2026-11-23)

- Schema on `puoxwtvjchihwjgnstpg` (7 migration records on remote; `portfolio_seed_fixture` is a no-op stub).
- Portfolio seed: `pnpm db:check-remote-seed` with dashboard anon key → 1 / 32 / 32 / 39.
- Build path: `VITE_SUPABASE_URL` + `VITE_SUPABASE_ANON_KEY` → `pnpm content:snapshot` logs `source=supabase`; `en.json` has 32 projects, 32 skills.

## Steps (owner)

[m3-owner-runbook.md](../../operations/m3-owner-runbook.md) §2.

1. Local proof (optional refresh): `pnpm db:reset && pnpm db:test`.
2. Review migrations and bead notes on RLS (`search_path`, `private.is_owner`).
3. Re-run remote smoke: `pnpm db:check-remote-seed` and `pnpm content:snapshot` with personal env (do not commit keys).
4. `bd close long18_github_io-63z.2 --reason "Remote schema + seed accepted <date>"`.

Remote already applied via MCP; this bead is **review and sign-off**, not another push.

## Known gaps

- Agent must not run `pnpm db:push-remote` without your explicit chat approval.
- `private.owner` populated when bead `63z.1` closes.