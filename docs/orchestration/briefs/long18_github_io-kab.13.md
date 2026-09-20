# Worker brief — long18_github_io-kab.13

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
- Other workers run at the same time (kab.10: `src/engine/render/scene-director*.ts`, `src/engine/stages/stage-view.ts`, `src/engine/stages/press-start/press-start-config.ts`, `src/engine/stages/player/player-config.ts`, `src/engine/input/**`; kab.11: `src/engine/stages/shipped/**`; kab.12: `src/engine/stages/stack/**`; kab.14: `src/engine/stages/explore/**`; kab.15: `src/panels/**`, `src/app.tsx`, `src/i18n/*.json`). Touch only what you own. If `pnpm verify` fails only in files you do not own, wait 60 s, rerun once, then report naming them.
- Run `pnpm verify` with a watchdog: `perl -e 'alarm 600; exec @ARGV' pnpm verify`. Lint fails on any warning.
- Specs are in `/Users/long18/Desktop/Projects/Port` (read-only). This repo re-implements them clean and structured: one public thing per file, files under 200 lines, no hardcoded user-facing text, `src/engine/core/**` imports nothing outside core.
- Icons: reuse the app's existing icon (`public/favicon.ico`) if one is ever needed; never draw new ones.
- No new packages and no asset files. Build the placeholder subject from `three` primitives in code coloured from `ctx.palette` (D27). Keep a `subjects/` split so models and art can replace a primitive later without touching beats. Do not copy anything from `/Users/long18/Desktop/Projects/Port/prototypes/shared/models` or `art` (licences not recorded here).
- Follow the two stages already built as the pattern: `src/engine/stages/press-start/**` and `src/engine/stages/player/**` (config with `low` block, `subjects/`, view, `index.ts`). Contract: `src/engine/stages/stage-view.ts`, `stage-context.ts`, `beat-window.ts`, `stage-config.ts`. Allocate in `build`, register with `ctx.tracker`; `update` allocates nothing. Under `ctx.reducedMotion` nothing moves by itself.
- Camera: another worker is adding an optional camera path to the contract. Put this stage's camera keyframes (`{ t, position:[x,y,z], target:[x,y,z] }[]`, plus `designAspect` and `designFov`) in your config as `camera`, from the spec §3/§4; do not move the camera yourself.
- Content: records shown in the scene (projects, skills, experience) come from `src/content/stage-copy.ts` `stageRefs(snapshot, stageId, slot)` and the snapshot; the view gets them through an optional argument to `create<Name>View(data?)` with a fixture default for tests. Words are DOM (another worker), never drawn in the canvas.
- Do not register the view; export `create<Name>View()` from your folder's `index.ts`.

## Bead

`long18_github_io-kab.13` — Stage 4 Timeline scene from primitives

## Goal

Spec: `/Users/long18/Desktop/Projects/Port/docs/features/stages/04-timeline.md` §2–§4 and §9; prototype motion and numbers: `/Users/long18/Desktop/Projects/Port/prototypes/layers/10-scene/subjects/path.js` and `/Users/long18/Desktop/Projects/Port/prototypes/layers/10-scene/README.md` §2–§3. Re-implement clean in TypeScript.
1. `src/engine/stages/timeline/timeline-config.ts`: all tunables, beat windows from §4, `camera` keyframes, `low` override.
2. `src/engine/stages/timeline/subjects/*.ts`: one file per subject.
3. `src/engine/stages/timeline/timeline-view.ts` implementing §4 with `beatWindow`; `enter()` + `scrub(1)` reaches the end state; `hold(p)` / `holdLook(p)` if the stage ends with a hold (spec §5), storing the look amount for the renderer to read via a `look` getter (number 0–1); `index.ts` exports `createTimelineView`.
4. List approximated or skipped beats in NOTES.

## Tests

`tests/engine/stages/timeline/`: build adds under `root` only; enter + scrub(1) = end pose; scrub idempotent; teardown + tracker.release disposes every geometry/material (count); low tier builds less. `pnpm verify` passes.

## Owns

`src/engine/stages/timeline/**`, `tests/engine/stages/timeline/**`.

## Report path

`/private/tmp/claude-502/-Users-long18-Desktop-Projects-long18-github-io/467ff289-5818-487b-8e06-b68f2fbffe61/scratchpad/long18_github_io-kab.13.txt` — only there, not under docs/.

## Known gaps

- None recorded yet.
