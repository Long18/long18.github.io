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

## Known gaps

- Owner row insert requires `63z.2` migration on remote first; you may close this bead only after the row exists.