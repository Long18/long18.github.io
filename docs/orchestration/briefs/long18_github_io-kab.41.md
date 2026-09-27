# Worker brief — long18_github_io-kab.41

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
- Other workers run at the same time (kab.39: `src/engine/render/context-recovery.ts`, `src/engine/render/attach-scene-runtime.ts`, `src/engine/render/scene-director*.ts`, `src/engine/stages/stage-registry.ts`; kab.40: `src/engine/core/**`, `src/engine/render/quality-follow.ts`, `src/app.tsx`; kab.42: `src/engine/assets/**`, `src/engine/render/stage-assets.ts`, `src/engine/audio/audio-director.ts`, `src/engine/audio/audio-events.ts`, `src/engine/audio/stage-beds.ts`). Touch only what you own. If `pnpm verify` fails only in files you do not own, wait 60 s, rerun once, then report naming them.
- Run `pnpm verify` with a watchdog: `perl -e 'alarm 600; exec @ARGV' pnpm verify`. Lint fails on any warning.
- Specs are in `/Users/long18/Desktop/Projects/Port` (read-only). This repo re-implements them clean and structured: one public thing per file, files under 200 lines, no hardcoded user-facing text, `src/engine/core/**` imports nothing outside core.
- Icons: reuse the app's existing icon (`public/favicon.ico`) if one is ever needed; never draw new ones.
- Bug fixes: for each finding write the test first and see it fail without the fix, then fix. Never weaken an existing test. A code reviewer traced these; if one turns out not to reproduce, say so in NOTES with the evidence instead of changing code.
- Add one "Do not X: consequence" line per fixed bug to the feature README named in Owns.
- Nothing allocated per frame in the touch path.

## Bead

`long18_github_io-kab.41` — Subject touch: stale tap, stuck drag, yaw drift, stuck lift, per-frame picking allocations

## Goal

Findings from an independent review (`src/engine/render/subject-touch.ts`, `attach-subject-touch.ts`, `src/engine/input/pick-subject.ts`):
1. A touch tap pokes a stale object: on touch, `pointerdown` arrives with no prior `pointermove`, and `pointerDown` uses `hoverObject` from the last frame's pick at the old position. Pick at the down coordinates.
2. A cancelled gesture leaves the drag stuck: no `touch-action` on the canvas and `pointercancel` not handled. Handle `pointercancel` like `pointerup`; set `touch-action: none` on the canvas while attached (restore on detach, reference-counted like the focus attributes).
3. Yaw drift: re-grabbing during ease-back sets `touchBaseYaw = rotation.y` (which includes the leftover offset) then resets the offset, so each re-grab adds yaw. Store the rest yaw once, as `restLift` does.
4. Lift stuck after dragging off a hovered object; reduced motion never clears `dragObject` and zeroes the yaw offset every frame (arrow-key turn shows one frame); `bindView` drops hover/drag without restoring lift and yaw. Track the lifted object separately, clear drag under reduced motion, restore before clearing on bind.
5. `frame` raycasts twice per frame (second `hitAt` redundant) and each pick allocates (`[...pickables]`, intersect result array, result object). Remove the second pick, reuse arrays (`intersectObjects(list, true, reused)` after `length = 0`).

## Tests

Tests for each scenario (fake camera/pick): tap picks at the down point; pointercancel ends the drag and eases back; repeated re-grabs return to the rest yaw; lift restored after drag-off and on bind; reduced-motion arrow turn persists; one pick per frame. `pnpm verify` passes.

## Owns

`src/engine/render/subject-touch*.ts`, `src/engine/render/attach-subject-touch.ts`, `src/engine/render/subject-keyboard.ts`, `src/engine/input/pick-subject.ts`, matching tests, `docs/features/stages/README.md`.

## Report path

`/private/tmp/claude-502/-Users-long18-Desktop-Projects-long18-github-io/467ff289-5818-487b-8e06-b68f2fbffe61/scratchpad/long18_github_io-kab.41.txt` — only there, not under docs/.

## Known gaps

- None recorded yet.
