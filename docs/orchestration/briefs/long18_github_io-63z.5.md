# Worker brief — long18_github_io-63z.5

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
- One other worker edits `src/content/` at the same time; ignore it. No new npm packages: use the Homebrew `supabase` CLI already on PATH.
- Do NOT run `supabase start`, `supabase link`, `supabase login` or anything that talks to a remote project. Do not write migrations (bead 63z.6 does).

## Bead

`long18_github_io-63z.5` — Local Supabase scaffold

## Goal

1. `supabase init` at the repo root (answer no to IDE settings). Keep the generated `supabase/config.toml`; set `project_id = "long18-portfolio"`.
2. `package.json` scripts only: `db:start` (`supabase start`), `db:stop`, `db:reset` (`supabase db reset`), `db:test` (`supabase test db`). Not part of `verify`.
3. `supabase/tests/.gitkeep` and `supabase/migrations/.gitkeep`.
4. `.gitignore`: keep what `supabase init` adds (`.branches`, `.temp`, env files).
5. `docs/operations/local-supabase.md`: how to start, reset and test locally (Docker required), that nothing here links a remote project, and Known gaps. Link it from `docs/operations/README.md`.

## Owns

`supabase/**`, `package.json` (scripts only), `.gitignore`, `docs/operations/local-supabase.md`, `docs/operations/README.md`.

## Report path

`/private/tmp/claude-502/-Users-long18-Desktop-Projects-long18-github-io/467ff289-5818-487b-8e06-b68f2fbffe61/scratchpad/long18_github_io-63z.5.txt` — only there, not under docs/.

## Known gaps

- None recorded yet.
