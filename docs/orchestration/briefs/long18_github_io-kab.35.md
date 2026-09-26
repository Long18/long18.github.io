# Worker brief — long18_github_io-kab.35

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
- Other workers run at the same time (kab.34: `src/engine/render/attach-scene-runtime.ts`, `src/engine/render/quality-follow.ts`, `src/engine/core/engine/**` (one new intent), `src/engine/stages/timeline/**`; kab.36: `src/engine/audio/audio-events.ts`, `src/engine/audio/audio-director.ts`, `src/engine/audio/attach-audio.ts`; kab.37: `src/engine/render/subject-touch*.ts`, `src/engine/render/attach-subject-touch.ts`, `src/engine/render/subject-keyboard.ts`, `src/i18n/*.json`). Touch only what you own. If `pnpm verify` fails only in files you do not own, wait 60 s, rerun once, then report naming them.
- Run `pnpm verify` with a watchdog: `perl -e 'alarm 600; exec @ARGV' pnpm verify`. Lint fails on any warning.
- Specs are in `/Users/long18/Desktop/Projects/Port` (read-only). This repo re-implements them clean and structured: one public thing per file, files under 200 lines, no hardcoded user-facing text, `src/engine/core/**` imports nothing outside core.
- Icons: reuse the app's existing icon (`public/favicon.ico`) if one is ever needed; never draw new ones.
- No new packages. Strings exist: `hud.tip.gateIdle`, `hud.keys.*` (en + vi).

## Bead

`long18_github_io-kab.35` — Gate idle tip and the keys line

## Goal

Spec: `/Users/long18/Desktop/Projects/Port/docs/features/stages/00-press-start.md` (Teaching: if nothing is drawn or held for a few seconds, a tip beside the ring names both routes), `/Users/long18/Desktop/Projects/Port/docs/features/hud/README.md` §6 (keys line on devices with a fine pointer: the hint line names the keys that work in the current state; gate tip after 4 s idle, at most three times per session — Port prototype `/Users/long18/Desktop/Projects/Port/prototypes/shared/hud-demo.js`).
1. `src/hud/gate/hud-gate-tip.tsx`: shows `hud.tip.gateIdle` beside the opening gate ring after 4 s with no hold or stroke, at most three times per session (`sessionStorage`, try/catch); hidden while holding/drawing; `aria-live="polite"`.
2. Keys line: on `(pointer: fine)` devices, the hint area shows the right `hud.keys.*` string for the state (scroll / hold / menu) — derive in a pure `src/hud/gate/keys-key.ts`; mount from `src/hud/hud-root.tsx` near the hint without covering controls.

## Tests

Pure tests for keys-key and the tip timing/session cap (fake time, throwing storage). `pnpm verify` passes; `perl -e 'alarm 360; exec @ARGV' pnpm test:a11y` passes.

## Owns

`src/hud/gate/hud-gate-tip.tsx`, `src/hud/gate/keys-key.ts`, `src/hud/gate/hud-gate.tsx` (mount only), `src/hud/hud-root.tsx`, matching tests.

## Report path

`/private/tmp/claude-502/-Users-long18-Desktop-Projects-long18-github-io/467ff289-5818-487b-8e06-b68f2fbffe61/scratchpad/long18_github_io-kab.35.txt` — only there, not under docs/.

## Known gaps

- None recorded yet.
