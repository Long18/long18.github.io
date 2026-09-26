# Worker brief — long18_github_io-kab.34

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
- Other workers run at the same time (kab.35: `src/hud/gate/**` except `hud-gate-draw.tsx`, `src/hud/hud-root.tsx`; kab.36: `src/engine/audio/audio-events.ts`, `src/engine/audio/audio-director.ts`, `src/engine/audio/attach-audio.ts`; kab.37: `src/engine/render/subject-touch*.ts`, `src/engine/render/attach-subject-touch.ts`, `src/engine/render/subject-keyboard.ts`, `src/i18n/*.json`). Touch only what you own. If `pnpm verify` fails only in files you do not own, wait 60 s, rerun once, then report naming them.
- Run `pnpm verify` with a watchdog: `perl -e 'alarm 600; exec @ARGV' pnpm verify`. Lint fails on any warning.
- Specs are in `/Users/long18/Desktop/Projects/Port` (read-only). This repo re-implements them clean and structured: one public thing per file, files under 200 lines, no hardcoded user-facing text, `src/engine/core/**` imports nothing outside core.
- Icons: reuse the app's existing icon (`public/favicon.ico`) if one is ever needed; never draw new ones.
- No new packages. Core stays pure.

## Bead

`long18_github_io-kab.34` — Follow the runtime quality tier and let Stage 4 places scroll

## Goal

Spec: `/Users/long18/Desktop/Projects/Port/docs/features/engine/README.md` §1 Quality (three tiers, sampled; snapshot `tier`), `/Users/long18/Desktop/Projects/Port/docs/features/rendering/README.md` §5 (pixel-ratio cap per tier), `/Users/long18/Desktop/Projects/Port/docs/features/stages/04-timeline.md` ("Stage 4's places scroll the stage to themselves when clicked, so the 3D path and the timeline list stay one control").
1. `src/engine/render/quality-follow.ts`: when `snapshot.tier` changes, call `host.setTier(tier)` once (and keep the stage views as built; a rebuild per tier is out of scope — note it). Call it from `renderSceneFrame` in `src/engine/render/attach-scene-runtime.ts` (keep the file ≤ 200 lines).
2. Core: a new intent `scrollToLocal({ stageId, t })` that moves the scroll target to that local progress inside the active stage only (clamped; ignored for other stages); dispatch-intent + intents + types; tests.
3. Stage 4: `timeline-view.ts` exposes `consumePlaceScroll()` already; in `renderSceneFrame` read it for the timeline stage each frame and dispatch `scrollToLocal` through a dispatch function passed into `createSceneRuntime` (add an optional `dispatch` option; `src/app.tsx` is not yours: if `app.tsx` must pass it, write the one-line change in NOTES instead and default to a no-op).

## Tests

Unit tests: quality-follow calls setTier only on change; scrollToLocal clamps and ignores non-active stages; place scroll dispatches once per click. `pnpm verify` passes.

## Owns

`src/engine/render/quality-follow.ts`, `src/engine/render/attach-scene-runtime.ts`, `src/engine/core/engine/**`, `src/engine/stages/timeline/**`, matching tests.

## Report path

`/private/tmp/claude-502/-Users-long18-Desktop-Projects-long18-github-io/467ff289-5818-487b-8e06-b68f2fbffe61/scratchpad/long18_github_io-kab.34.txt` — only there, not under docs/.

## Known gaps

- None recorded yet.
