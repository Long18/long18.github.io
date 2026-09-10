# Worker brief — long18_github_io-3fm.3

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
- Spec (read-only): `/Users/long18/Desktop/Projects/Port/docs/features/engine/README.md` and `/Users/long18/Desktop/Projects/Port/prototypes/shared/stage-scroll.js` (hold behaviour). Code style: follow `src/engine/core/loading/loading-state.ts` (factory function, plain object, no classes unless one public class per file).
- Time is injected (pass `dt` or `now` in seconds); no `Date`, `performance`, `setTimeout` or DOM in the module.

## Bead

`long18_github_io-3fm.3` — Core gates: hold timeline and hysteresis

## Goal

Gate kinds `hold` (with `duration`), `click`, `auto` (threshold). `createHold({ duration, reducedMotion })`: `press()`, `release()`, `step(dt)`, `progress`; rises linearly while held; on a release before completion runs back to 0 over 0.4 s (instantly with reduced motion); a press within 0.5 s of the release resumes from the current progress; stays at 1 after completion until `reset()`. Hooks: `onCancel` on an incomplete release, `onComplete` once. `gateVisible(prev, local)`: true above 0.95, false below 0.90, else prev. Tests for every rule.

## Owns

`src/engine/core/gates/**`, `tests/engine/core/gates.test.ts`

## Out of scope

Other core parts, the engine facade (`3fm.7`), docs, package.json.

## Report path

`/private/tmp/claude-502/-Users-long18-Desktop-Projects-long18-github-io/467ff289-5818-487b-8e06-b68f2fbffe61/scratchpad/long18_github_io-3fm.3.txt` (the orchestrator files it under docs/orchestration/reports/). Under unit, give the count for your own test file.

## Known gaps

- None recorded yet.
