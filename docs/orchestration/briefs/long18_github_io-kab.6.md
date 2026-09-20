# Worker brief — long18_github_io-kab.6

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
- Other workers run at the same time (kab.4: `supabase/seed.sql`, `src/content/snapshot/fixture.ts`, `src/content/stage-copy.ts`; kab.5: `src/engine/render/scene-director*.ts`, `src/engine/stages/stage-registry.ts`, `src/app.tsx`, core timeline/segment update speed; kab.7: `src/engine/stages/press-start/**`; kab.8: `src/engine/stages/player/**`; kab.9: `scripts/check-file-length.mjs`, `package.json` verify script). Touch only what you own. If `pnpm verify` fails only in files you do not own, wait 60 s, rerun once, then report naming them.
- Run `pnpm verify` with a watchdog: `perl -e 'alarm 600; exec @ARGV' pnpm verify`. Lint fails on any warning.
- Specs are in `/Users/long18/Desktop/Projects/Port` (read-only). This repo re-implements them clean and structured: one public thing per file, files under 200 lines, no hardcoded user-facing text, `src/engine/core/**` imports nothing outside core.
- Icons: reuse the app's existing icon (`public/favicon.ico`) if one is ever needed; never draw new ones.
- No new packages. No three import in anything pure; the applier may import three.

## Bead

`long18_github_io-kab.6` — Camera: framed field of view, per-stage path, pointer rig fade

## Goal

Spec: `/Users/long18/Desktop/Projects/Port/docs/features/camera/README.md` §1, §3, §4. Existing: `src/engine/camera/rig.ts` (pointer rig with the 85–100% fade).
1. `src/engine/camera/framing.ts` (pure): `fovFor({ designAspect, designFov, aspect, capFov })` widens the vertical field of view as the screen gets narrower than the design aspect, up to the cap; 30° wide / 40° narrow defaults in `camera-config.ts`.
2. `src/engine/camera/camera-path.ts` (pure): keyframes `{ t, position:[x,y,z], target:[x,y,z] }` sampled by local progress with smoothstep between keys (authored paths come later from model files; this is the coded stand-in).
3. `src/engine/camera/apply-camera.ts`: `applyCamera(camera, { path, t, rigOffset, influence, zoom, fov })` sets position/lookAt/fov on a `PerspectiveCamera` without accumulating (rig offset applied on top each frame); `zoom` pulls toward the target by a share (hold looks: up to 8% shatter, 30% tunnel).
4. Reduced motion: rig off, path still follows scroll.
5. Update `docs/features/camera/README.md` (this repo) with what is built.

## Tests

`tests/engine/camera/framing.test.ts`, `camera-path.test.ts` (endpoints exact, monotonic between keys, clamp outside 0–1), `apply-camera.test.ts` (no accumulation over 100 frames, zoom share, influence 0 removes the rig). Existing rig tests stay green. `pnpm verify` passes.

## Owns

`src/engine/camera/**`, `tests/engine/camera/**`, `docs/features/camera/README.md`.

## Report path

`/private/tmp/claude-502/-Users-long18-Desktop-Projects-long18-github-io/467ff289-5818-487b-8e06-b68f2fbffe61/scratchpad/long18_github_io-kab.6.txt` — only there, not under docs/.

## Known gaps

- None recorded yet.
