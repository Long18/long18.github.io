# Worker brief — long18_github_io-kab.42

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
- Other workers run at the same time (kab.39: `src/engine/render/context-recovery.ts`, `src/engine/render/attach-scene-runtime.ts`, `src/engine/render/scene-director*.ts`, `src/engine/stages/stage-registry.ts`; kab.40: `src/engine/core/**`, `src/engine/render/quality-follow.ts`, `src/app.tsx`; kab.41: `src/engine/render/subject-touch*.ts`, `src/engine/render/attach-subject-touch.ts`, `src/engine/render/subject-keyboard.ts`, `src/engine/input/pick-subject.ts`). Touch only what you own. If `pnpm verify` fails only in files you do not own, wait 60 s, rerun once, then report naming them.
- Run `pnpm verify` with a watchdog: `perl -e 'alarm 600; exec @ARGV' pnpm verify`. Lint fails on any warning.
- Specs are in `/Users/long18/Desktop/Projects/Port` (read-only). This repo re-implements them clean and structured: one public thing per file, files under 200 lines, no hardcoded user-facing text, `src/engine/core/**` imports nothing outside core.
- Icons: reuse the app's existing icon (`public/favicon.ico`) if one is ever needed; never draw new ones.
- Bug fixes: for each finding write the test first and see it fail without the fix, then fix. Never weaken an existing test. A code reviewer traced these; if one turns out not to reproduce, say so in NOTES with the evidence instead of changing code.
- Add one "Do not X: consequence" line per fixed bug to the feature README named in Owns.

## Bead

`long18_github_io-kab.42` — Shared texture lifetimes, upload queue after dispose, audio per-frame allocations

## Goal

Findings from an independent review:
1. The upload queue in `src/engine/render/stage-assets.ts` is created per director and never cancelled on dispose; idle `renderer.initTexture` jobs can run after teardown. Add `cancel()` to the queue (`src/engine/assets/upload-queue.ts`) and call it when the stage assets are disposed (export a dispose from `stage-assets.ts`; the director file is not yours — state in NOTES the one call the orchestrator must add if the director does not already dispose it).
2. Shared textures: the module-level cache in `src/engine/assets/texture-loader.ts` hands the same `Texture` to every caller (`town-map` is used by Stage 4 and Stage 5); each stage tracks and disposes it, so one release disposes it under the other. Reference-count: the per-stage assets helper hands out a handle whose dispose decrements, and the texture is disposed at zero.
3. The in-flight load promise is bound to the first caller's AbortSignal; if it aborts, every waiter gets AbortError. Decouple the shared load from per-caller signals (each caller races its own signal).
4. Audio per-frame allocations: `diffAudioEvents` allocates an events array each frame; during a hold `holdCrossfadeBeds` allocates a Map and arrays per frame, plus `Object.keys`/`find`. Reuse arrays/maps.

## Tests

Tests: cancel prevents queued jobs; a texture shared by two stages survives one release and is disposed after both; one caller aborting does not reject another's load; audio diff reuses its array (same reference across frames). `pnpm verify` passes.

## Owns

`src/engine/assets/**`, `src/engine/render/stage-assets.ts`, `src/engine/audio/audio-director.ts`, `src/engine/audio/audio-events.ts`, `src/engine/audio/stage-beds.ts`, matching tests, `docs/features/loader/README.md`.

## Report path

`/private/tmp/claude-502/-Users-long18-Desktop-Projects-long18-github-io/467ff289-5818-487b-8e06-b68f2fbffe61/scratchpad/long18_github_io-kab.42.txt` — only there, not under docs/.

## Known gaps

- None recorded yet.
