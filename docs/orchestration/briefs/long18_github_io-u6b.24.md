# Worker brief — long18_github_io-u6b.24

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
- Other workers run in parallel on `src/engine/**`, `src/panels/contact/**` and `src/plain/contact*`. Touch ONLY the files listed under "Owns".
- Run `pnpm verify` with a watchdog: `perl -e 'alarm 600; exec @ARGV' pnpm verify`. Lint fails on any warning.
- Stop any server you start (`vite preview`, `vite dev`) before you exit.

## Bead

`long18_github_io-u6b.24` — Experience language switch no longer navigates to /vi/ (smoke red)

## Goal

`pnpm test:a11y` fails both tests in `tests/e2e/experience-smoke.spec.ts`: after clicking the button named "Language: English. Switch to Vietnamese" in experience mode, the URL stays `/?experience` (expected `/vi/`). It passed before the uncommitted HUD changes (`git diff src/hud/hud-root.tsx`, new `src/hud/visitor/**` level pill mounted beside the language switch).

1. Reproduce with `perl -e 'alarm 300; exec @ARGV' pnpm exec playwright test tests/e2e/experience-smoke.spec.ts`. Read the trace or error context under `test-results/` to see whether the click lands on another element, the handler is gone, or navigation is cancelled.
2. Fix the cause in HUD code (do not change the test's expectations). Keep the level pill and toast working (`tests/hud/visitor` stays green).
3. If the cause is outside "Owns", stop and ASK with the file and line.

## Acceptance

`experience-smoke.spec.ts` passes; `pnpm verify` passes; `tests/hud/**` pass.

## Owns

`src/hud/**`, `src/styles/hud*.css` if one exists, `tests/hud/**`.

## Report path

`/private/tmp/cursor-orch/long18_github_io-u6b.24.txt` — only there, not under docs/.

## Known gaps

- None recorded yet.
