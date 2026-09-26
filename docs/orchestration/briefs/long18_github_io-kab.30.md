# Worker brief — long18_github_io-kab.30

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
- Other workers run at the same time (kab.31: `src/engine/stages/track-scene-disposables.ts`, `src/engine/stages/{player,stack}/subjects/track-scene-disposables.ts` and their importers; kab.32: `src/hud/dock/**`, `src/panels/contact/**`, `src/i18n/*.json`, `src/hud/hud-root.tsx`; kab.33: `src/hud/gate/hud-gate*.tsx`, `src/hud/gate/draw-*.ts`, `src/engine/core/gates/**`, `src/engine/core/engine/**` (gate intents only), `src/engine/audio/attach-audio.ts`). Touch only what you own. If `pnpm verify` fails only in files you do not own, wait 60 s, rerun once, then report naming them.
- Run `pnpm verify` with a watchdog: `perl -e 'alarm 600; exec @ARGV' pnpm verify`. Lint fails on any warning.
- Specs are in `/Users/long18/Desktop/Projects/Port` (read-only). This repo re-implements them clean and structured: one public thing per file, files under 200 lines, no hardcoded user-facing text, `src/engine/core/**` imports nothing outside core.
- Icons: reuse the app's existing icon (`public/favicon.ico`) if one is ever needed; never draw new ones.
- No new packages. Change only numbers in config files; no view or subject logic.

## Bead

`long18_github_io-kab.30` — Keep every stage subject in frame, checked by a test

## Goal

In the browser, Stage 0's hand is out of view (dark frame) and Stage 2's panes reach the hint. A test can catch this without eyes.
1. `tests/engine/stages/in-frame.test.ts`: for each stage view (from `src/engine/stages/stage-registry.ts` factories with the fixture snapshot, primitive subjects since tests have no assets), build with a real `PerspectiveCamera` at aspect 16/9 and 9/19.5 (phone), apply the stage's `camera` path at t = 0, 0.5, 0.95 using `sampleCameraPath` + `fovFor` from `src/engine/camera/**`, compute each top-level subject's world bounding box (`Box3.setFromObject`), project its centre to NDC and assert the main subject's centre is inside x∈[-0.9,0.9], y∈[-0.7,0.8] (leaving the HUD top row and dock) and its box is not fully behind the camera. Which object is "the main subject" per stage: read each view's `pickables()` (first entry) or the first child of root.
2. Fix the configs (camera keyframes, subject positions/scales in `*-config.ts`) until the test passes, matching the framing described in each `/Users/long18/Desktop/Projects/Port/docs/features/stages/0*-*.md` §3 and the prototype numbers in `/Users/long18/Desktop/Projects/Port/prototypes/layers/10-scene/subjects/`.
3. List per stage what you changed in NOTES.

## Tests

The new test passes at both aspects for all six stages; existing stage tests stay green. `pnpm verify` passes.

## Owns

`src/engine/stages/*/*-config.ts`, `tests/engine/stages/in-frame.test.ts`.

## Report path

`/private/tmp/claude-502/-Users-long18-Desktop-Projects-long18-github-io/467ff289-5818-487b-8e06-b68f2fbffe61/scratchpad/long18_github_io-kab.30.txt` — only there, not under docs/.

## Known gaps

- None recorded yet.
