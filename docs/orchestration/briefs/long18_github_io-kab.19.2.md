# Worker brief — long18_github_io-kab.19.2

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
- Run `pnpm verify` with a watchdog: `perl -e 'alarm 600; exec @ARGV' pnpm verify`. Lint fails on any warning.
- Specs are in `/Users/long18/Desktop/Projects/Port` (read-only). Re-implement them clean and structured: one public thing per file, files under 200 lines, no hardcoded user-facing text, `src/engine/core/**` imports nothing outside core. Match the prototype's numbers exactly (timings, sizes, breakpoints).
- You are the only worker running. Do not touch `src/plain/**`, `src/i18n/**`, `src/main.tsx`, `supabase/**` (uncommitted work of others is in the tree; leave it).

## Bead

`long18_github_io-kab.19.2` — Framing distance ignores subject size: Stage 0 hand disappears

## Goal

Bug: after kab.19.1, `http://localhost:5173/?experience` (already running; do not start a server) shows Stage 0 with no hand. Cause: Port wraps every subject with `fit()` (`/Users/long18/Desktop/Projects/Port/prototypes/layers/10-scene/scene.js`, "Wraps an assembly in native units so it fits a sphere of radius 1 at the origin") and puts the camera at `z = distance * (1 - DOLLY * scrolled)` looking at the origin; subjects with their own `view` (map, tunnel) skip framing and call `camera.clearViewOffset()`. v4 subjects live in each stage's world units around its camera path target, so `distanceForFrame` (`src/engine/camera/framing.ts`) puts the camera at the wrong distance.

1. Write the failing test first: a director/framing test where a subject of radius R at the path target must stay inside the view frustum and fill the slot (projected diameter ≈ slot size within 10%).
2. Give the stage contract a measured subject radius: optional `subjectRadius` on `StageCamera` (`src/engine/stages/stage-view.ts`), or measured once by the director from the view's subject root after `build` with `Box3`/`Sphere` — pick the one that needs no per-frame allocation and fewer stage edits; never inside the frame loop. Distance = radius × the Port formula, along the path's existing direction from the target; keep Port's scroll dolly behaviour if the stage path already provides it (do not double it).
3. Stages whose camera is their own (Port `view`: the Stage 5 map, the Stage 3 tunnel flight, and any stage with no subject slot) skip framing and clear the view offset.
4. Front-scene objects (Stage 0 hand via `mountFront`) must use the same camera and land in the slot.
5. Visual check is required: write a throwaway Playwright script in your scratch area (system Chrome, `channel: 'chrome'`, never install browsers; watchdog `perl -e 'alarm 120; exec @ARGV'`) that opens `http://localhost:5173/?experience` at 1280×800 and 375×812, waits 8 s, saves screenshots next to the report, and also logs the bounding rect of `[data-subject-slot][data-active="true"]`. Report the screenshot paths and say whether the hand sits in the slot. Do not commit the script.

Tests above plus existing camera/render tests; `pnpm verify` passes (if it fails only on files you do not own, say which).

## Owns

`src/engine/camera/**`, `src/engine/render/scene-director*.ts`, `src/engine/render/subject-frame-read.ts`, `src/engine/stages/stage-view.ts`, stage camera configs under `src/engine/stages/*/` only if they must declare a radius or opt out, matching tests under `tests/engine/**`, `docs/features/camera/README.md`.

## Report path

`/private/tmp/claude-502/-Users-long18--claude-spares-spare-qpSfHG/788f6e35-9727-4ddd-9ca8-bb0340fe7109/scratchpad/long18_github_io-kab.19.2.txt` — only there, not under docs/.

## Known gaps

- None recorded yet.
