# Worker brief — long18_github_io-kab.37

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
- Other workers run at the same time (kab.34: `src/engine/render/attach-scene-runtime.ts`, `src/engine/render/quality-follow.ts`, `src/engine/core/engine/**` (one new intent), `src/engine/stages/timeline/**`; kab.35: `src/hud/gate/**` except `hud-gate-draw.tsx`, `src/hud/hud-root.tsx`; kab.36: `src/engine/audio/audio-events.ts`, `src/engine/audio/audio-director.ts`, `src/engine/audio/attach-audio.ts`). Touch only what you own. If `pnpm verify` fails only in files you do not own, wait 60 s, rerun once, then report naming them.
- Run `pnpm verify` with a watchdog: `perl -e 'alarm 600; exec @ARGV' pnpm verify`. Lint fails on any warning.
- Specs are in `/Users/long18/Desktop/Projects/Port` (read-only). This repo re-implements them clean and structured: one public thing per file, files under 200 lines, no hardcoded user-facing text, `src/engine/core/**` imports nothing outside core.
- Icons: reuse the app's existing icon (`public/favicon.ico`) if one is ever needed; never draw new ones.
- No new packages. Every string in en + vi.

## Bead

`long18_github_io-kab.37` — Keyboard equivalent for subject touch

## Goal

Port has no keyboard route for touching a subject (`/Users/long18/Desktop/Projects/Port/docs/features/stages/README.md` Known gaps). Build the proposal: the canvas becomes focusable (`tabIndex=0`, set in `attach-subject-touch.ts` on the target), with an `aria-label` from i18n (`scene.touch.label`: "Scene. Enter to poke, arrow keys to turn"); while focused, Enter/Space pokes the active stage's main subject (first pickable), Left/Right arrows turn it by one step with the same ease-back as a drag, and a visible focus ring (CSS outline on the canvas). Space must not also trigger the gate hold while the canvas has focus: stop propagation only for these keys on the canvas.
1. `src/engine/render/subject-keyboard.ts`: key handling → calls on `SubjectTouch` (add `pokeMain()` and `turnBy(step)` there).
2. Detach on dispose.

## Tests

Tests: Enter pokes the first pickable; arrows change yaw and ease back; listeners removed on detach; Space on canvas does not reach a window listener. `pnpm verify` passes; `perl -e 'alarm 360; exec @ARGV' pnpm test:a11y` passes.

## Owns

`src/engine/render/subject-touch*.ts`, `src/engine/render/attach-subject-touch.ts`, `src/engine/render/subject-keyboard.ts`, `src/i18n/en.json`, `src/i18n/vi.json`, matching tests, `docs/features/stages/README.md` (remove the keyboard gap line).

## Report path

`/private/tmp/claude-502/-Users-long18-Desktop-Projects-long18-github-io/467ff289-5818-487b-8e06-b68f2fbffe61/scratchpad/long18_github_io-kab.37.txt` — only there, not under docs/.

## Known gaps

- None recorded yet.
