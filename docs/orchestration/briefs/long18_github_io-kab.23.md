# Worker brief — long18_github_io-kab.23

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
- Other workers run at the same time (kab.20: `src/engine/stages/<stage>/**` view and subject files, `src/engine/input/pick*.ts`, `src/engine/render/subject-touch*.ts`; kab.21: `src/engine/render/scene-director.ts` (context hooks only), `src/app.tsx`, `src/engine/frame-loop.ts`, `src/hud/gate/hud-hint.tsx`, `src/hud/gate/hint-key.ts`, `src/i18n/*.json`). Touch only what you own. If `pnpm verify` fails only in files you do not own, wait 60 s, rerun once, then report naming them.
- Run `pnpm verify` with a watchdog: `perl -e 'alarm 600; exec @ARGV' pnpm verify`. Lint fails on any warning.
- Specs are in `/Users/long18/Desktop/Projects/Port` (read-only). This repo re-implements them clean and structured: one public thing per file, files under 200 lines, no hardcoded user-facing text, `src/engine/core/**` imports nothing outside core.
- Icons: reuse the app's existing icon (`public/favicon.ico`) if one is ever needed; never draw new ones.
- No new packages. Core stays pure.

## Bead

`long18_github_io-kab.23` — Wire hold hooks and the idle hint cue

## Goal

Spec: `/Users/long18/Desktop/Projects/Port/docs/features/engine/README.md` §1 (Hold: a stage may hang `hold(p)` every frame above 0, `holdCancel()` on a release that did not complete, `holdLook(p)` for the look), `/Users/long18/Desktop/Projects/Port/docs/features/stages/README.md` §6 ("When the visitor stops, the hint says what to do": the hint hides as soon as the scene moves and comes back 3 s after it settles; before the first scroll after 1.5 s; Loading pinned while subjects load; nothing while the hold button shows).
1. Core: segments get optional `hold?(p)`, `holdCancel?()`, `holdLook?(p)`; the engine calls them on the active segment from the hold timeline each step (look = the hold timeline value; it runs back after a release). `src/engine/stages/stage-segment.ts` forwards them to the view's optional hooks.
2. Core idle cue: the snapshot `hint` becomes null while the position moves and returns after the settle delays above (config in core); keep current hint kinds. Time is injected (dt), no real timers.
3. Update core tests; add tests for hook calls (hold above 0, cancel on early release, none after completion until next stage) and the idle timings.

## Tests

Core tests as above; segment forwarding test. `pnpm verify` passes.

## Owns

`src/engine/core/**`, `src/engine/stages/stage-segment.ts`, `tests/engine/core/**`, `tests/engine/stages/stage-segment.test.ts`, `docs/features/engine/README.md`.

## Report path

`/private/tmp/claude-502/-Users-long18-Desktop-Projects-long18-github-io/467ff289-5818-487b-8e06-b68f2fbffe61/scratchpad/long18_github_io-kab.23.txt` — only there, not under docs/.

## Known gaps

- None recorded yet.
