# Worker brief — long18_github_io-3fm.2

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
- Spec (read-only): `/Users/long18/Desktop/Projects/Port/docs/features/engine/README.md`. Code style: follow `src/engine/core/loading/loading-state.ts` (factory function, plain object, no classes unless one public class per file).
- Time is injected (pass `dt` or `now` in seconds); no `Date`, `performance`, `setTimeout` or DOM in the module.

## Bead

`long18_github_io-3fm.2` — Core timeline: segments and local progress

## Goal

Export `Segment` type `{ id, length, kind: 'stage'|'gate', enter, scrub(p), update(dt), teardown, gate?, cover? }` (lengths in viewport heights). `createTimeline(segments, { narrow })` with lengths ×0.7 when narrow, `bounds()` (start/end per segment), `locate(position)` → `{ index, local }`, and `setPosition(position)` that runs teardown on the old segment and enter on the new one when the index changes, and calls `scrub(local)` only when the position moved. `update(dt)` forwards to the active segment. `resize(narrow)` recomputes bounds. Tests use spy segments.

## Owns

`src/engine/core/timeline/**`, `tests/engine/core/timeline.test.ts`

## Out of scope

Other core parts, the engine facade (`3fm.7`), docs, package.json.

## Report path

`/private/tmp/claude-502/-Users-long18-Desktop-Projects-long18-github-io/467ff289-5818-487b-8e06-b68f2fbffe61/scratchpad/long18_github_io-3fm.2.txt` (the orchestrator files it under docs/orchestration/reports/). Under unit, give the count for your own test file.

## Known gaps

- None recorded yet.
