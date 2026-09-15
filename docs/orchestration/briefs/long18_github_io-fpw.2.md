# Worker brief — long18_github_io-fpw.2

Status: Draft

## Worker contract

- Do only the bead task named. Do not expand scope.
- Do not rethink architecture; follow `docs/foundation/architecture.md` and `CLAUDE.md`.
- Do not use thinking/reasoning mode. Execute → test → report.
- Report in exact STATUS/METRICS shape from `docs/orchestration/orchestrator-brief.md`.
- If blocked, stop and return ASK. Do not invent policy.
- Time limits: no single command runs longer than 10 minutes, and a whole task longer than 30 minutes. Do not download browsers, SDKs or other large binaries (`playwright install` included); use what is installed. If a command hits its limit, kill it, report `STATUS: fail` with the command and its last output, and ASK.
- Do not commit or push. Do not add packages unless the brief says so.
- Claim with `bd update <id> --claim`; close with `bd close <id>` only when acceptance passes.
- Other workers run in parallel: touch ONLY the files listed under "Owns".

## Bead

`long18_github_io-fpw.2` — Wire design tokens into src/styles/tokens.css

## Goal

Port `/Users/long18/Desktop/Projects/Port/prototypes/shared/tokens.css` (read-only) into `src/styles/tokens.css` as a Tailwind 4 `@theme` block, keeping Port's token names. Do not import the file anywhere; fpw.3 wires it.

## Owns

`src/styles/tokens.css`, one token note under `docs/design/` (update an existing doc if one covers tokens).

## Out of scope

base.css, entry wiring, fonts/assets, docs/README.md.

## Report path

`docs/orchestration/reports/long18_github_io-fpw.2.txt`

## Known gaps

- None recorded yet.
