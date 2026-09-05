# Worker brief — long18_github_io-fpw.7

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
## Bead

`long18_github_io-fpw.7` — Wire Supabase project config for later (no runtime dependency)

## Goal

1. Replace the whole legacy `.env.example` (EmailJS, Next era) with the v4 canonical names, placeholder values only, one comment line each saying where it lives:
   - `VITE_SUPABASE_URL` — browser-safe, injected at build.
   - `VITE_SUPABASE_ANON_KEY` — browser-safe, injected at build.
   - `SUPABASE_SERVICE_ROLE_KEY` — CI secret only; never prefixed `VITE_`.
   - `GITHUB_DISPATCH_TOKEN` — comment-only entry: lives as a Supabase secret of the `publish` Edge Function, never in `.env` or Actions.
   Drop the contact-form key (no contact form in v4 yet).
2. `docs/operations/deployment.md` §3: add a "Name" column to the secrets table using exactly those names; remove the contact-form row; replace Known gap "Canonical variable name list not written." with "Supabase project ref not supplied yet; no project is linked and no client package is installed."

## Do not

Create a Supabase project, run `supabase init`, install `@supabase/supabase-js`, write migrations or RLS, touch `.github/workflows`, commit.

## Owns

`.env.example`, `docs/operations/deployment.md`.

## Report path

`/private/tmp/claude-502/-Users-long18-Desktop-Projects-long18-github-io/467ff289-5818-487b-8e06-b68f2fbffe61/scratchpad/long18_github_io-fpw.7.txt` (the orchestrator files it under docs/orchestration/reports/).

## Known gaps

- None recorded yet.
