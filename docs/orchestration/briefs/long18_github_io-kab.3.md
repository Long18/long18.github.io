# Worker brief — long18_github_io-kab.3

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
- Other workers run at the same time (renderer host: `src/engine/render/**`, `src/app.tsx`, `package.json`; stage contract: `src/engine/stages/**`). Touch only what you own. If `pnpm verify` fails only in files you do not own, wait 60 s, rerun once, then report naming them.
- Run `pnpm verify` with a watchdog: `perl -e 'alarm 600; exec @ARGV' pnpm verify`. Lint fails on any warning.
- Specs are in `/Users/long18/Desktop/Projects/Port` (read-only). This repo re-implements them clean and structured: one public thing per file, files under 200 lines, no hardcoded user-facing text, `src/engine/core/**` imports nothing outside core.
- Icons: reuse the app's existing icon (`public/favicon.ico`) if one is ever needed; never draw new ones.
- No new packages. Do not import `three`.

## Bead

`long18_github_io-kab.3` — Loading groups: critical, per stage, heavy late

## Goal

Spec: `/Users/long18/Desktop/Projects/Port/docs/features/loader/README.md` §2–§4, `/Users/long18/Desktop/Projects/Port/docs/features/engine/README.md` §1 (loading state, "is stage N ready").
1. Core (`src/engine/core/loading/**`, pure): groups. `register(id, { group, weight? })` where group is `'critical' | 'stage:<id>' | 'late:<id>'`; `groupProgress(group)`, `stageReady(stageId)` (its `stage:` group done; `late:` not required), `weightedProgress()`; keep the existing API working for current callers (default group `critical`, weight 1).
2. `src/engine/core/loading/progress-tween.ts` (pure): eases displayed progress toward the weighted value so the counter never jumps backward or skips (time constant in a config object); counts up 0→100.
3. `src/engine/core/loading/wait-cap.ts` (pure): after `capMs` (config, default 8000) the gate may open with whatever is ready; returns `{ open, pinnedHintStages }`.
4. Engine snapshot: if `loadProgress` is computed in core from loading, switch it to the tweened weighted value; expose `stageReady` through the snapshot field the HUD already reads for the loading hint, without changing HUD code. If that needs a HUD change, stop and list it in NOTES instead.
5. `src/engine/assets/loader.ts`: `loadAsset(url, loading, { group, signal })` registers in its group; add `src/engine/assets/upload-queue.ts`: a queue of GPU upload callbacks drained in `requestIdleCallback` (injected scheduler), with `flush()` before a stage is shown.
6. Update `docs/features/loader/README.md` (this repo) with what is built and the numbers chosen.

## Tests

Core tests under `tests/engine/core/loading/` (groups, weights, stageReady, tween monotonic and frame-rate independent, wait cap); `tests/engine/assets/upload-queue.test.ts` with a fake scheduler. Existing loading tests stay green. `pnpm verify` passes.

## Owns

`src/engine/core/loading/**`, `src/engine/core/engine/**` (only the loadProgress / stage-ready wiring), `src/engine/assets/**`, `tests/engine/core/loading/**`, `tests/engine/assets/**`, `docs/features/loader/README.md`.

## Report path

`/private/tmp/claude-502/-Users-long18-Desktop-Projects-long18-github-io/467ff289-5818-487b-8e06-b68f2fbffe61/scratchpad/long18_github_io-kab.3.txt` — only there, not under docs/.

## Known gaps

- None recorded yet.
