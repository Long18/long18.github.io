# Owner brief — long18_github_io-63z.2

Status: Draft

## Bead

`long18_github_io-63z.2` — Owner: approve schema and RLS before remote apply

## Steps

[m3-owner-runbook.md](../../operations/m3-owner-runbook.md) §2.

1. Local proof: `pnpm db:reset && pnpm db:test` (24 pgTAP tests).
2. Review migrations `20261122144443_content.sql` and `20261123120000_project_sections.sql` plus bead notes on RLS.
3. `supabase link --project-ref puoxwtvjchihwjgnstpg` then `pnpm db:push-remote` when approved.
4. `bd close long18_github_io-63z.2 --reason "Remote migrations applied <date>"`

## Known gaps

- Agent must not run remote apply without your explicit message in chat approving push.