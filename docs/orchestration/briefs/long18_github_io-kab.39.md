# Worker brief — long18_github_io-kab.39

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
- Other workers run at the same time (kab.40: `src/engine/core/**`, `src/engine/render/quality-follow.ts`, `src/app.tsx`; kab.41: `src/engine/render/subject-touch*.ts`, `src/engine/render/attach-subject-touch.ts`, `src/engine/render/subject-keyboard.ts`, `src/engine/input/pick-subject.ts`; kab.42: `src/engine/assets/**`, `src/engine/render/stage-assets.ts`, `src/engine/audio/audio-director.ts`, `src/engine/audio/audio-events.ts`, `src/engine/audio/stage-beds.ts`). Touch only what you own. If `pnpm verify` fails only in files you do not own, wait 60 s, rerun once, then report naming them.
- Run `pnpm verify` with a watchdog: `perl -e 'alarm 600; exec @ARGV' pnpm verify`. Lint fails on any warning.
- Specs are in `/Users/long18/Desktop/Projects/Port` (read-only). This repo re-implements them clean and structured: one public thing per file, files under 200 lines, no hardcoded user-facing text, `src/engine/core/**` imports nothing outside core.
- Icons: reuse the app's existing icon (`public/favicon.ico`) if one is ever needed; never draw new ones.
- Bug fixes: for each finding write the test first and see it fail without the fix, then fix. Never weaken an existing test. A code reviewer traced these; if one turns out not to reproduce, say so in NOTES with the evidence instead of changing code.
- Add one "Do not X: consequence" line per fixed bug to the feature README named in Owns.

## Bead

`long18_github_io-kab.39` — Context restore and StrictMode leave the scene runtime broken or leaking

## Goal

Findings from an independent review:
1. After a WebGL context restore, subject touch, quality follow and Stage 4 place-scroll stop working. `src/engine/render/context-recovery.ts` disposes the wrapped director from `createSceneRuntime` (which detaches touch and deletes its `runtimeSlots` entry), then rebuilds a bare `createSceneDirector` with no slot, so `renderSceneFrame` finds no slot. Fix: one helper both `createSceneRuntime` and the rebuild use (director + touch + quality follow + place scroll + canvas focus), or rebuild through `createSceneRuntime`.
2. Teardown during a pending restore: the old director is disposed, the rebuild awaits `build()`, the app tears down meanwhile; when `build()` resolves the new director is installed on a disposed host and never disposed (GPU objects and the pointer listener leak). Add a disposed flag / AbortSignal and dispose the fresh director if set after the await.
3. A failed rebuild leaves `paused = true` and `data-webgl="lost"` forever, with an unhandled rejection. Catch, dispose the partial director, and fall back to plain mode (`src/plain/mode/redirect-to-plain.ts`).
4. StrictMode double build: `attach-scene-runtime.ts` calls `bindStageSnapshot` (resets the view cache) per effect run; the first director keeps awaiting builds and calls `viewFor` after the second run reset the cache, so views are built twice into two contexts and the first director's dispose releases objects the second uses. Resolve the views once before any await and pass them to the director (no `viewFor` after an await), and accept an AbortSignal in `createSceneRuntime` so a cancelled run stops early.

## Tests

Tests with fake hosts/directors: after restore, renderSceneFrame still follows the tier and dispatches place scroll and touch is attached; dispose during a pending rebuild disposes the fresh director; a rejected rebuild clears pause and calls the fallback; two overlapping createSceneRuntime calls with the first aborted never build a view twice. `pnpm verify` passes; `perl -e 'alarm 360; exec @ARGV' pnpm test:a11y` passes.

## Owns

`src/engine/render/context-recovery.ts`, `src/engine/render/attach-scene-runtime.ts`, `src/engine/render/scene-director*.ts`, `src/engine/stages/stage-registry.ts`, matching tests, `docs/features/rendering/README.md`.

## Report path

`/private/tmp/claude-502/-Users-long18-Desktop-Projects-long18-github-io/467ff289-5818-487b-8e06-b68f2fbffe61/scratchpad/long18_github_io-kab.39.txt` — only there, not under docs/.

## Known gaps

- None recorded yet.
