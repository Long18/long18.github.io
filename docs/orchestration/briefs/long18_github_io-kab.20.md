# Worker brief — long18_github_io-kab.20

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
- Other workers run at the same time (kab.21: `src/engine/render/scene-director.ts` (context hooks only), `src/app.tsx`, `src/engine/frame-loop.ts`, `src/hud/gate/hud-hint.tsx`, `src/hud/gate/hint-key.ts`, `src/i18n/*.json`; kab.23: `src/engine/stages/stage-segment.ts`, `src/engine/core/**`). Touch only what you own. If `pnpm verify` fails only in files you do not own, wait 60 s, rerun once, then report naming them.
- Run `pnpm verify` with a watchdog: `perl -e 'alarm 600; exec @ARGV' pnpm verify`. Lint fails on any warning.
- Specs are in `/Users/long18/Desktop/Projects/Port` (read-only). This repo re-implements them clean and structured: one public thing per file, files under 200 lines, no hardcoded user-facing text, `src/engine/core/**` imports nothing outside core.
- Icons: reuse the app's existing icon (`public/favicon.ico`) if one is ever needed; never draw new ones.
- No new packages.

## Bead

`long18_github_io-kab.20` — Subject touch: hover lift, drag turn, click poke

## Goal

Spec: `/Users/long18/Desktop/Projects/Port/docs/features/stages/README.md` §5 (Touch row), `/Users/long18/Desktop/Projects/Port/docs/features/camera/README.md` §4 (drag turns the subject about its vertical axis with inertia and eases back; the camera never leaves its path), each stage doc §3/§4 for that stage's poke reaction.
1. `src/engine/input/pick-subject.ts`: raycast helper (three `Raycaster`) from normalised pointer to the active stage's pickable objects; allocate the raycaster and vectors once.
2. `src/engine/render/subject-touch.ts`: hover → lift (scale/offset by config), drag → yaw with inertia and ease back to pose (time constants in `subject-touch-config.ts`), click (no drag) → `view.poke?(objectName)`. Exposed to the director through a small object the director calls each frame (the director file is not yours: export `createSubjectTouch(...)` and state in NOTES the 3 lines the orchestrator must add).
3. `src/engine/stages/stage-view.ts` is not yours either: views add optional `pickables(): Object3D[]` and `poke(id)` as extra properties on their returned object; type them locally (`StageView<StageContext> & { pickables?, poke? }`) and list the contract change in NOTES.
4. Per stage (`src/engine/stages/<stage>/<stage>-view.ts`): pickables and a poke reaction from the spec (Stage 1 knight cheers/hops; Stage 2 pane flips; Stage 3 coin flips; Stage 4 place scrolls to itself — just emit an event the orchestrator can wire; Stage 5 marker). Keep each file under 200 lines.
5. Reduced motion: hover/drag still work, no inertia animation (snap).
6. Keyboard equivalent is a known gap in Port; propose one in NOTES, do not build it.

## Tests

Unit tests: inertia decays and eases back to pose (fake time); click vs drag threshold; reduced motion snaps; each stage's `pickables()` returns objects under its root and `poke` changes pose. `pnpm verify` passes.

## Owns

`src/engine/input/pick-subject.ts`, `src/engine/render/subject-touch*.ts`, `src/engine/stages/{press-start,player,shipped,stack,timeline,explore}/*-view.ts` and their `subjects/`, matching tests.

## Report path

`/private/tmp/claude-502/-Users-long18-Desktop-Projects-long18-github-io/467ff289-5818-487b-8e06-b68f2fbffe61/scratchpad/long18_github_io-kab.20.txt` — only there, not under docs/.

## Known gaps

- None recorded yet.
