# Worker brief — long18_github_io-kab.21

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
- Other workers run at the same time (kab.20: `src/engine/stages/<stage>/**` view and subject files, `src/engine/input/pick*.ts`, `src/engine/render/subject-touch*.ts`; kab.23: `src/engine/stages/stage-segment.ts`, `src/engine/core/**`). Touch only what you own. If `pnpm verify` fails only in files you do not own, wait 60 s, rerun once, then report naming them.
- Run `pnpm verify` with a watchdog: `perl -e 'alarm 600; exec @ARGV' pnpm verify`. Lint fails on any warning.
- Specs are in `/Users/long18/Desktop/Projects/Port` (read-only). This repo re-implements them clean and structured: one public thing per file, files under 200 lines, no hardcoded user-facing text, `src/engine/core/**` imports nothing outside core.
- Icons: reuse the app's existing icon (`public/favicon.ico`) if one is ever needed; never draw new ones.
- No new packages. Every string in both locales.

## Bead

`long18_github_io-kab.21` — Context loss and hidden page states

## Goal

Spec: `/Users/long18/Desktop/Projects/Port/docs/features/engine/README.md` §6 (context loss is a state: pause and show a restoring message; on restore re-upload and resume; if no context at all → plain mode, already built), hidden page stops the loop (and audio, later).
1. `src/app.tsx`: on context lost stop rendering and set a `contextLost` flag the HUD can read; on restore rebuild the scene director (dispose + build) and resume. Keep `src/app.tsx` under 200 lines (move setup into `src/engine/render/` helpers you own: `src/engine/render/context-recovery.ts`).
2. HUD: the hint shows "Restoring…" (new key `hud.hint.restoring`, en + vi) while the context is lost. The engine snapshot and `HudRoot` belong to others, so write the flag to `document.documentElement.dataset.webgl = 'lost'` and let `hud-hint.tsx` read it with a tiny hook. State this choice in NOTES.
3. `src/engine/frame-loop.ts`: when hidden, stop requesting frames entirely (resume on visible) instead of spinning a hidden rAF; keep its tests green and add one.

## Tests

Tests: context-recovery helper (lost → paused, restored → director rebuilt once); frame loop stops while hidden and resumes; hint shows the restoring key when the flag is set. `pnpm verify` passes; `perl -e 'alarm 360; exec @ARGV' pnpm test:a11y` passes.

## Owns

`src/app.tsx`, `src/engine/render/context-recovery.ts`, `src/engine/frame-loop.ts`, `src/hud/gate/hud-hint.tsx`, `src/hud/gate/hint-key.ts`, `src/i18n/en.json`, `src/i18n/vi.json`, matching tests, `docs/features/rendering/README.md` (one status row).

## Report path

`/private/tmp/claude-502/-Users-long18-Desktop-Projects-long18-github-io/467ff289-5818-487b-8e06-b68f2fbffe61/scratchpad/long18_github_io-kab.21.txt` — only there, not under docs/.

## Known gaps

- None recorded yet.
