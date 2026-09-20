# Worker brief — long18_github_io-kab.10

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
- Other workers run at the same time (kab.11: `src/engine/stages/shipped/**`; kab.12: `src/engine/stages/stack/**`; kab.13: `src/engine/stages/timeline/**`; kab.14: `src/engine/stages/explore/**`; kab.15: `src/panels/**`, `src/app.tsx`, `src/i18n/*.json`). Touch only what you own. If `pnpm verify` fails only in files you do not own, wait 60 s, rerun once, then report naming them.
- Run `pnpm verify` with a watchdog: `perl -e 'alarm 600; exec @ARGV' pnpm verify`. Lint fails on any warning.
- Specs are in `/Users/long18/Desktop/Projects/Port` (read-only). This repo re-implements them clean and structured: one public thing per file, files under 200 lines, no hardcoded user-facing text, `src/engine/core/**` imports nothing outside core.
- Icons: reuse the app's existing icon (`public/favicon.ico`) if one is ever needed; never draw new ones.
- No new packages.

## Bead

`long18_github_io-kab.10` — Director drives the camera from each stage's path and the pointer rig

## Goal

Spec: `/Users/long18/Desktop/Projects/Port/docs/features/camera/README.md` §1, §3, §4. Built pieces: `src/engine/camera/framing.ts` (`fovFor`), `camera-path.ts`, `apply-camera.ts`, `rig.ts`; `src/engine/render/scene-director.ts` (today fixes the camera at (0,0,5)).
1. `src/engine/stages/stage-view.ts`: optional `camera?: { path: CameraKey[]; designAspect: number; designFov: number }` on `StageView` (type from `src/engine/camera/camera-path.ts`). Stages that set no camera keep a default framing (director config).
2. Director: each frame, for the active stage: `sampleCameraPath(path, localProgress)`, `fovFor(...)` from the canvas aspect, rig offset from `rig.step(dt, localProgress)`, `applyCamera(...)`; the camera eases between stages' framings over the swap (~0.45 s, config). Reduced motion: rig off.
3. Pointer: `src/engine/input/**` sends normalised pointer (−1..1) to the rig through a small `onPointer` callback the director exposes (no core change; pointer is a render concern). Remove the listener on dispose.
4. Give Stage 0 and Stage 1 their camera: in `press-start-config.ts` and `player-config.ts` add `camera` keyframes from their spec §3 (Stage 0: framed subject dollied in 12% and turned; Stage 1: slow push in and rise over the hands) and expose it on their views via `camera` (edit only the config files plus the one line in each view's returned object if needed — the view files are otherwise not yours).
5. Update `docs/features/camera/README.md` status.

## Tests

Director tests: the camera position follows the active stage's path at t=0 and t=1; no accumulation with a constant pointer over 100 frames; reduced motion ignores pointer; swap eases between framings. `pnpm verify` passes.

## Owns

`src/engine/render/scene-director*.ts`, `src/engine/stages/stage-view.ts`, `src/engine/stages/press-start/press-start-config.ts`, `src/engine/stages/press-start/press-start-view.ts` (camera line only), `src/engine/stages/player/player-config.ts`, `src/engine/stages/player/player-view.ts` (camera line only), `src/engine/input/**`, matching tests, `docs/features/camera/README.md`.

## Report path

`/private/tmp/claude-502/-Users-long18-Desktop-Projects-long18-github-io/467ff289-5818-487b-8e06-b68f2fbffe61/scratchpad/long18_github_io-kab.10.txt` — only there, not under docs/.

## Known gaps

- None recorded yet.
