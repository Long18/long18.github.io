# Worker brief — long18_github_io-kab.38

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
- You are the only worker running.
- Run `pnpm verify` with a watchdog: `perl -e 'alarm 600; exec @ARGV' pnpm verify`. Lint fails on any warning.
- Specs are in `/Users/long18/Desktop/Projects/Port` (read-only). This repo re-implements them clean and structured: one public thing per file, files under 200 lines, no hardcoded user-facing text, `src/engine/core/**` imports nothing outside core.
- Icons: reuse the app's existing icon (`public/favicon.ico`) if one is ever needed; never draw new ones.
- No new packages. Use the existing Playwright setup (`playwright.config.ts`, system Chrome locally, time limits already set). Run with a watchdog: `perl -e 'alarm 360; exec @ARGV' pnpm test:a11y` (the suite runs every spec in `tests/e2e`).
- Do not change application code. If a check fails because of a real bug, keep the test, mark it `test.fixme` with a one-line reason, and report the bug in NOTES — do not weaken the assertion.

## Bead

`long18_github_io-kab.38` — Experience smoke test in Playwright

## Goal

`tests/e2e/plain-a11y.spec.ts` covers the plain pages only. Add `tests/e2e/experience-smoke.spec.ts` against the built site (`vite preview`, as the config does), on `/?experience`:
1. The page loads with no console errors (collect `page.on('console')` errors and `pageerror`), a canvas with `role="application"` exists, and the HUD root `.hud` appears.
2. Opening gate: within 15 s `.hud[data-gate="shown"]` and a button named "Hold to start" are visible.
3. Hold: focus the page body and hold Space ~2 s (keyboard down, wait, up); then the sr-only stage alternative names a stage other than "Press start" within 15 s.
4. Ruler jump: click `LV 05` (on a 1280×800 viewport); within 20 s the alternative names "Explore" and the Explore grid lists at least one project.
5. Contact dialog: click "Get in touch", a `role="dialog"` appears; Escape closes it and focus returns to the button.
6. Language: switch to Vietnamese via the HUD button; the URL becomes `/vi/` and `html[lang=vi]`.
Headless Chrome may render WebGL in software; keep timeouts generous but under the config caps. Add one line to `docs/foundation/testing.md`.

## Tests

The new spec passes alongside the plain a11y spec within the 5-minute cap. `pnpm verify` passes.

## Owns

`tests/e2e/experience-smoke.spec.ts`, `docs/foundation/testing.md`.

## Report path

`/private/tmp/claude-502/-Users-long18-Desktop-Projects-long18-github-io/467ff289-5818-487b-8e06-b68f2fbffe61/scratchpad/long18_github_io-kab.38.txt` — only there, not under docs/.

## Known gaps

- None recorded yet.
