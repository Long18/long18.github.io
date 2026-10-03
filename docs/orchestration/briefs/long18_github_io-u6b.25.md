# Worker brief — long18_github_io-u6b.25

Status: Draft

## Worker contract

- Do only the bead task named. Do not expand scope.
- Do not rethink architecture; follow `docs/foundation/architecture.md` and `CLAUDE.md`.
- Do not use thinking/reasoning mode. Execute → test → report.
- Report in exact STATUS/METRICS shape from `docs/orchestration/orchestrator-brief.md`.
- If blocked, stop and return ASK. Do not invent policy.
- Time limits: no single command runs longer than 10 minutes, and a whole task longer than 30 minutes. Do not download browsers, SDKs or other large binaries (`playwright install` included); use what is installed. If a command hits its limit, kill it, report `STATUS: fail` with the command and its last output, and ASK.
- Do not commit or push. Do not add packages.
- Claim with `bd update <id> --claim`; close with `bd close <id>` only when acceptance passes.
- Other workers run in parallel on `src/engine/**` and `src/hud/**`. Touch ONLY the files listed under "Owns".
- Run `pnpm verify` with a watchdog: `perl -e 'alarm 600; exec @ARGV' pnpm verify`. Lint fails on any warning.
- Stop any server you start before you exit.

## Bead

`long18_github_io-u6b.25` — Contact form fails axe color-contrast on /contact/ and /vi/contact/

## Goal

axe reports the submit button "Send message" at contrast 1.46: text `var(--hud-bg)` (#f4f0e3) on `var(--color-accent)` (#f1c31c). Port's contact modal uses dark text/black Send (`/Users/long18/Desktop/Projects/Port/prototypes/` contact dialog, `prototypes/shared/tokens.css`). Use the existing ink token from `src/styles/` tokens for the button text (or the Port black-button styling) so the ratio is at least 4.5:1, in both the dialog and the plain page if they share the class. Do not add new colour values; use tokens that exist.

## Acceptance

`perl -e 'alarm 420; exec @ARGV' pnpm exec playwright test tests/e2e/plain-a11y.spec.ts` passes for `/contact/` and `/vi/contact/`; `pnpm verify` passes.

## Owns

`src/panels/contact/**`, `src/plain/contact-page.tsx`, `src/plain/contact/**`, matching tests.

## Report path

`/private/tmp/cursor-orch/long18_github_io-u6b.25.txt` — only there, not under docs/.

## Known gaps

- None recorded yet.
