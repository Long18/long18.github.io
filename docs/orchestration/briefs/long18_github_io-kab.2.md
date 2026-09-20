# Worker brief — long18_github_io-kab.2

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
- Other workers run at the same time (renderer host: `src/engine/render/**`, `src/app.tsx`, `package.json`; loading groups: `src/engine/core/loading/**`, `src/engine/assets/**`). Touch only what you own. If `pnpm verify` fails only in files you do not own, wait 60 s, rerun once, then report naming them.
- Run `pnpm verify` with a watchdog: `perl -e 'alarm 600; exec @ARGV' pnpm verify`. Lint fails on any warning.
- Specs are in `/Users/long18/Desktop/Projects/Port` (read-only). This repo re-implements them clean and structured: one public thing per file, files under 200 lines, no hardcoded user-facing text, `src/engine/core/**` imports nothing outside core.
- Icons: reuse the app's existing icon (`public/favicon.ico`) if one is ever needed; never draw new ones.
- No new packages. Do not import `three` (another worker is installing it); keep types generic.

## Bead

`long18_github_io-kab.2` — Stage view contract, beat windows and disposal tracker

## Goal

Spec: `/Users/long18/Desktop/Projects/Port/docs/features/stages/README.md` §4–§5, `/Users/long18/Desktop/Projects/Port/docs/features/engine/README.md` §1 (segment hooks) and §6 (one configuration per stage with a `low` override).
1. `src/engine/stages/stage-view.ts`: `StageView<Ctx>` type: `build(ctx)` (prebuild everything; may be async; gets an `AbortSignal`), `enter()`, `scrub(t)`, `update(dt, speed)`, `teardown()`, optional `hold(p)`, `holdCancel()`, `holdLook(p)`. Rule (doc comment, one line): enter + full scrub reaches the end state.
2. `src/engine/stages/beat-window.ts` (pure): `beatWindow(t, a, b)` = clamp((t−a)/(b−a), 0, 1); `beatActive(t, a, b)`.
3. `src/engine/stages/stage-config.ts` (pure): `resolveStageConfig(base, low, tier)` returns `base` merged with `low` on the lowest tier (deep merge of plain objects only).
4. `src/engine/stages/disposal-tracker.ts`: `createDisposalTracker()` → `{ track(disposable), listen(target, type, fn), timeout(fn, ms), interval(fn, ms), signal, release() }`. `release()` calls `dispose()` on every tracked object once, removes listeners, clears timers, aborts the signal; safe to call twice. Structural type `{ dispose(): void }`, so geometries, materials, textures and render targets fit without importing three.
5. `src/engine/stages/stage-segment.ts`: replace `toSegment` in `src/engine/stages/empty-stage.ts` with `toStageSegment(stage, view?)`: the segment's `enter/scrub/update/teardown` call the view when one is given, else no-op. Keep gate/cover logic as today. Update the one import in `src/app.tsx` only if the export name changes — prefer keeping `toSegment` exported from `empty-stage.ts` as a thin wrapper so `src/app.tsx` is untouched.
6. `docs/features/stages/README.md` (this repo): replace the skeleton with the contract: hooks, windows, config `low`, disposal rule ("do not create in update: allocate in build").

## Tests

`tests/engine/stages/beat-window.test.ts`, `stage-config.test.ts`, `disposal-tracker.test.ts` (each disposable once, listeners removed, timers cleared with fake timers, signal aborted, double release safe), `stage-segment.test.ts` (hooks forwarded; jump replay = enter + scrub(1) + teardown reaches the end state with a fake view). `pnpm verify` passes.

## Owns

`src/engine/stages/**`, `tests/engine/stages/**`, `docs/features/stages/README.md`.

## Report path

`/private/tmp/claude-502/-Users-long18-Desktop-Projects-long18-github-io/467ff289-5818-487b-8e06-b68f2fbffe61/scratchpad/long18_github_io-kab.2.txt` — only there, not under docs/.

## Known gaps

- None recorded yet.
