# Worker brief — long18_github_io-kab.7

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
- Other workers run at the same time (kab.4: `supabase/seed.sql`, `src/content/snapshot/fixture.ts`, `src/content/stage-copy.ts`; kab.5: `src/engine/render/scene-director*.ts`, `src/engine/stages/stage-registry.ts`, `src/app.tsx`, core timeline/segment update speed; kab.6: `src/engine/camera/**`; kab.8: `src/engine/stages/player/**`; kab.9: `scripts/check-file-length.mjs`, `package.json` verify script). Touch only what you own. If `pnpm verify` fails only in files you do not own, wait 60 s, rerun once, then report naming them.
- Run `pnpm verify` with a watchdog: `perl -e 'alarm 600; exec @ARGV' pnpm verify`. Lint fails on any warning.
- Specs are in `/Users/long18/Desktop/Projects/Port` (read-only). This repo re-implements them clean and structured: one public thing per file, files under 200 lines, no hardcoded user-facing text, `src/engine/core/**` imports nothing outside core.
- Icons: reuse the app's existing icon (`public/favicon.ico`) if one is ever needed; never draw new ones.
- No new packages and no asset files. Build the placeholder subject from `three` primitives in code (boxes, spheres, cylinders, extrusions, planes with flat colours) coloured from `ctx.palette` (D27 paper/ink/yellow). Keep a `subjects/` split so models and art can replace a primitive later without touching beats. Do not copy anything from `/Users/long18/Desktop/Projects/Port/prototypes/shared/models` or `art` (licences not recorded here).
- Use the contract as built: `src/engine/stages/stage-view.ts` (`StageView<StageContext>`), `src/engine/stages/stage-context.ts`, `beatWindow` from `src/engine/stages/beat-window.ts`, `resolveStageConfig` from `stage-config.ts`. Everything is allocated in `build` and registered with `ctx.tracker`; `update` allocates nothing (reuse vectors). Under `ctx.reducedMotion` nothing moves by itself.
- Do not register the view anywhere; export `create<Name>View()` from `index.ts` in your folder. The orchestrator wires it.
- Text is DOM, not in the canvas: do not draw words.

## Bead

`long18_github_io-kab.7` — Stage 0 Press start scene from primitives

## Goal

Spec: `/Users/long18/Desktop/Projects/Port/docs/features/stages/00-press-start.md` §3 (Scene), §4 (Beats), §9 (Quality tiers); prototype for motion and numbers: `/Users/long18/Desktop/Projects/Port/prototypes/layers/10-scene/subjects/hand.js` and `/Users/long18/Desktop/Projects/Port/prototypes/layers/10-scene/README.md` §3 (subject contract). Re-implement clean in TypeScript; do not port the prototype's DOM or global code.
1. `src/engine/stages/press-start/press-start-config.ts`: every tunable number of the stage in one typed object with a `low` override block (fewer particles, simpler geometry), beat windows taken from §4 of the spec.
2. `src/engine/stages/press-start/subjects/*.ts`: one file per subject (primitive placeholder), each with `build(ctx)` returning its objects and a `pose(...)` function the view calls.
3. `src/engine/stages/press-start/press-start-view.ts`: `StageView<StageContext>` implementing the §4 beats with `beatWindow`; `scrub(1)` after `enter()` reaches the end state; `update(dt, speed)` does ambient motion only; idle motion stops under reduced motion. `index.ts` exports `createPressStartView()`.
4. List every beat you approximated or skipped in NOTES (another worker owns the stages README).

## Tests

`tests/engine/stages/press-start/` with a fake `StageContext` (real `three` objects are fine in Node: `Group`, `PerspectiveCamera`, geometries): build adds objects under `root` only; `enter()` + `scrub(1)` equals the end pose; `scrub` is idempotent (scrub(0.5) twice = once); `teardown()` + `tracker.release()` disposes every geometry and material built (count them); `low` tier builds fewer particles. `pnpm verify` passes.

## Owns

`src/engine/stages/press-start/**`, `tests/engine/stages/press-start/**`.

## Report path

`/private/tmp/claude-502/-Users-long18-Desktop-Projects-long18-github-io/467ff289-5818-487b-8e06-b68f2fbffe61/scratchpad/long18_github_io-kab.7.txt` — only there, not under docs/.

## Known gaps

- None recorded yet.
