# Worker brief — long18_github_io-fpw.4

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

`long18_github_io-fpw.4` — GitHub Actions verify and Pages deploy skeleton

## Goal

- `.github/workflows/verify.yml`: on pull_request and push to main; pnpm (version from package.json `packageManager`), Node LTS, `pnpm install --frozen-lockfile`, `pnpm verify`.
- `.github/workflows/pages.yml`: triggers ONLY `workflow_dispatch` and `repository_dispatch` (types: [publish]); build with `pnpm build`, upload `dist` via actions/upload-pages-artifact, deploy via actions/deploy-pages. No push trigger (owner switches the live site later). Leave a placeholder step comment for the M3 content snapshot.
- Do NOT edit or delete legacy `deploy.yml` / `static.yml`.

## Owns

`.github/workflows/verify.yml`, `.github/workflows/pages.yml`, `docs/operations/deployment.md`.

## Out of scope

Pages settings, DNS, secrets, Supabase Edge Function, package.json.

## Report path

`docs/orchestration/reports/long18_github_io-fpw.4.txt`

## Known gaps

- None recorded yet.
