# Worker brief — long18_github_io-kab.40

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
- Other workers run at the same time (kab.39: `src/engine/render/context-recovery.ts`, `src/engine/render/attach-scene-runtime.ts`, `src/engine/render/scene-director*.ts`, `src/engine/stages/stage-registry.ts`; kab.41: `src/engine/render/subject-touch*.ts`, `src/engine/render/attach-subject-touch.ts`, `src/engine/render/subject-keyboard.ts`, `src/engine/input/pick-subject.ts`; kab.42: `src/engine/assets/**`, `src/engine/render/stage-assets.ts`, `src/engine/audio/audio-director.ts`, `src/engine/audio/audio-events.ts`, `src/engine/audio/stage-beds.ts`). Touch only what you own. If `pnpm verify` fails only in files you do not own, wait 60 s, rerun once, then report naming them.
- Run `pnpm verify` with a watchdog: `perl -e 'alarm 600; exec @ARGV' pnpm verify`. Lint fails on any warning.
- Specs are in `/Users/long18/Desktop/Projects/Port` (read-only). This repo re-implements them clean and structured: one public thing per file, files under 200 lines, no hardcoded user-facing text, `src/engine/core/**` imports nothing outside core.
- Icons: reuse the app's existing icon (`public/favicon.ico`) if one is ever needed; never draw new ones.
- Bug fixes: for each finding write the test first and see it fail without the fix, then fix. Never weaken an existing test. A code reviewer traced these; if one turns out not to reproduce, say so in NOTES with the evidence instead of changing code.
- Add one "Do not X: consequence" line per fixed bug to the feature README named in Owns.
- Core stays pure.

## Bead

`long18_github_io-kab.40` — Core: stroke chime never reaches audio, initial tier forced high, hold hooks miss p=1, stale holding flag

## Goal

Findings from an independent review:
1. The loader chime for an accepted circle stroke never plays: `strokeEnd` sets `strokeChime = true`, `advanceGate()` → `beginAdvance` → `publish()` publishes `strokeAccepted: true` and clears it, then `strokeEnd` publishes again with false — all inside the pointer event, so the once-per-frame audio read never sees true. Latch it until the end of the next `step()` (or a counter audio can diff).
2. The quality tier is forced to 'high' on the first frame: the engine's stepper starts at `initial: 'high'` while the host was created with `resolveInitialQuality(...).tier` (e.g. 'low'), and `quality-follow.ts` pushes 'high' on the first frame. Pass the resolved initial tier into `createEngine` (new option) and on to `createQualityStepper`; `src/app.tsx` passes it.
3. Hold hooks never receive p=1: `tickSegmentHoldHooks` in `stage-advance.ts` returns once `hold.completed`, so `view.hold`/`holdLook` top out below 1. Deliver p=1 once on completion.
4. `gateHolding` in `engine.ts` is never reset on handover: a key still down when the gate advances leaves `holding` true into the next gate. Reset on stage change/handover.
5. `circle-stroke` `progress()` and `nearComplete()` recompute O(n) metrics with atan2 on every publish: cache per sample count.

## Tests

Core tests for each: chime visible in the snapshot read after the frame; initial tier respected by the first snapshot; hold hook gets 1 exactly once; holding false after advance; stroke metrics computed once per sample. `pnpm verify` passes.

## Owns

`src/engine/core/**`, `src/engine/render/quality-follow.ts`, `src/app.tsx` (pass the tier only), `tests/engine/core/**`, `tests/engine/render/quality-follow.test.ts`, `docs/features/engine/README.md`.

## Report path

`/private/tmp/claude-502/-Users-long18-Desktop-Projects-long18-github-io/467ff289-5818-487b-8e06-b68f2fbffe61/scratchpad/long18_github_io-kab.40.txt` — only there, not under docs/.

## Known gaps

- None recorded yet.
