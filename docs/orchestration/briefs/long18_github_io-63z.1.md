# Owner brief — long18_github_io-63z.1

Status: Draft

## Bead

`long18_github_io-63z.1` — Owner: Supabase project ref and owner email

## Steps

Follow [m3-owner-runbook.md](../../operations/m3-owner-runbook.md) §1 only.

1. Add Auth redirect URLs for production and local admin.
2. Sign in once; after migration apply (`63z.2`), insert `private.owner` row for your Auth UUID.
3. Tell the orchestrator the sign-in email (bead note only).
4. `bd close long18_github_io-63z.1 --reason "<email configured, owner row inserted>"`

Project ref is already recorded: `puoxwtvjchihwjgnstpg`.

## Evidence (2026-11-23)

- Remote schema is live; `private.owner` has **0** rows until you run the insert (step 3).
- SQL template: `scripts/m3-owner-insert-owner.sql.example`.
- **Gotcha:** `.env.local` → local Supabase. Magic link from default `pnpm dev` does **not** create remote users (Mailpit only). Use Dashboard **Add user** or remote `VITE_*` dev (runbook §1).

## Known gaps

- Sign-in email is bead notes only; never commit it.