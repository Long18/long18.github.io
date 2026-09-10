# Worker brief — long18_github_io-3fm.6

Status: Draft

## Worker contract

- Do only the bead task named. Do not expand scope.
- Do not rethink architecture; follow `docs/foundation/architecture.md` and `CLAUDE.md`.
- Do not use thinking/reasoning mode. Execute → test → report.
- Report in exact STATUS/METRICS shape from `docs/orchestration/orchestrator-brief.md`.
- If blocked, stop and return ASK. Do not invent policy.
- Do not commit or push. Do not add packages unless the brief says so.
- Claim with `bd update <id> --claim`; close with `bd close <id>` only when acceptance passes.
- Other workers run in parallel: touch ONLY the files listed under "Owns".
- Five other workers edit sibling folders under `src/engine/` at the same time. If `pnpm verify` fails only in files you do not own, wait 60 s and rerun once; if it still fails, report `verify: fail` naming those files. Never edit them.
- Spec (read-only): `/Users/long18/Desktop/Projects/Port/docs/features/engine/README.md`and `/Users/long18/Desktop/Projects/Port/docs/features/camera/README.md`. Code style: follow `src/engine/core/loading/loading-state.ts` (factory function, plain object, no classes unless one public class per file).
- Time is injected (pass `dt` or `now` in seconds); no `Date`, `performance`, `setTimeout` or DOM in the module.

## Bead

`long18_github_io-3fm.6` — Camera rig math (pure)

## Goal

`src/engine/camera/rig.ts`: `createRig({ timeConstant, maxOffset, reducedMotion })` with `setPointer(x, y)` in -1..1, `step(dt, localProgress)` → `{ x, y }` offset smoothed by the time constant and multiplied by influence that is 1 until local 0.85 then falls linearly to 0 at 1; reduced motion returns 0. No three, no DOM. Tests.

## Owns

`src/engine/camera/rig.ts`, `tests/engine/camera/rig.test.ts`

## Out of scope

Other core parts, the engine facade (`3fm.7`), docs, package.json.

## Report path

`/private/tmp/claude-502/-Users-long18-Desktop-Projects-long18-github-io/467ff289-5818-487b-8e06-b68f2fbffe61/scratchpad/long18_github_io-3fm.6.txt` (the orchestrator files it under docs/orchestration/reports/). Under unit, give the count for your own test file.

## Known gaps

- None recorded yet.
