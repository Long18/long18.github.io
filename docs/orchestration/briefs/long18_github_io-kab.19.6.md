# Worker brief — long18_github_io-kab.19.6

Status: Draft

## Worker contract

- Do only the bead task named. Do not expand scope.
- Do not rethink architecture; follow `docs/foundation/architecture.md` and `CLAUDE.md`.
- Do not use thinking/reasoning mode. Execute → test → report.
- Report in exact STATUS/METRICS shape from `docs/orchestration/orchestrator-brief.md`.
- If blocked, stop and return ASK. Do not invent policy.
- Time limits: no single command runs longer than 10 minutes, and a whole task longer than 30 minutes. Do not download browsers, SDKs or other large binaries (`playwright install` included); use what is installed. If a command hits its limit, kill it, report `STATUS: fail` with the command and its last output, and ASK.
- Do not commit or push. Do not add packages.
- Claim with `bd update <id> --claim`; close with `bd close <id>` only when acceptance passes.
- Other workers run in parallel on `src/engine/stages/press-start/**`, `src/engine/assets/**` and `src/admin/**`. Touch ONLY the files listed under "Owns". If the hand model does not load at all, that is bead kab.19.5's job: note it and work on placement with what loads. If `pnpm verify` fails only in files you do not own, wait 60 s, rerun once, then report naming them and judge your slice by `pnpm exec vitest run <your tests>`, `pnpm exec eslint <your files> --max-warnings 0` and `node scripts/check-file-length.mjs`.
- Run `pnpm verify` with a watchdog: `perl -e 'alarm 600; exec @ARGV' pnpm verify`. Lint fails on any warning.
- Specs are in `/Users/long18/Desktop/Projects/Port` (read-only). Match the prototype's numbers exactly. Nothing created inside the frame loop; `teardown` releases what the stage made.
- Stop any server you start before you exit.

## Bead

`long18_github_io-kab.19.6` — Stage 1 dawn backdrop is a letterboxed band and the two hands are primitive bars

## Goal

`evidence/fidelity/stage-1-player-1280x800-pair.png` (run `perl -e 'alarm 300; exec @ARGV' node scripts/fidelity-shots.mjs`, see `docs/operations/fidelity.md`): Port (left) paints the dawn sky and hills edge to edge, with two clay hands holding the scene. v4 (right) shows the painting as a horizontal band with blank grey above and below, and two coloured bars where the hands should be.

1. Backdrop: make it cover the viewport at every aspect the way Port does (`prototypes/layers/10-scene/subjects/player.js`, `scene.js`, Stage 1 backdrop sizing; compare `prototypes/layers/10-scene/scene.css` if the painting is a CSS layer there). Test the cover maths (aspect in, plane size out) first.
2. Hands: Stage 1 uses the same `godot-xr-hand.glb` (see `docs/assets/manifest.md`). Pose, mirror and place both per Port `player.js`. If the bars are a loading fallback, find why the model is not swapped in (shared cause with kab.19.5 → note it, do not edit their files).

## Second pass (with kab.19.11)

The GLB now loads (kab.19.5 set the meshopt decoder), so the clay hands render. The new shots show:

- Stage 1 (`stage-1-player-1280x800-pair.png`): the painting fills the frame now, but each hand is a speck at the end of a very long sleeve (yellow and dark bars). Port's hands are large, near the bottom corners, holding the scene. The sleeve length or the hand scale is wrong relative to Port `player.js`.
- Stage 0 (`gate-1280x800-pair.png`, bead `long18_github_io-kab.19.11`): the clay hand is open-palmed with fingers spread. Port `prototypes/layers/10-scene/subjects/hand.js` curls Middle, Ring, Little (`[1.45, 1.6, 0.9]`), keeps Index nearly straight (`[0.08, 0.06]`), folds the Thumb over the middle finger, and puts the index tip on the ring.

Both hands share `src/engine/stages/player/subjects/hand-curl-rig.ts` and `hand-sleeve-mesh.ts`; Stage 0 builds in `src/engine/stages/press-start/subjects/hand-model-subject.ts` (calls `rig.pose(0, 0)`). Fix both in this pass, tests first for the pose numbers and the sleeve length relative to the hand length. Claim `long18_github_io-kab.19.11` too and close each bead only when its own pair matches.

Shots: start the dev server yourself (`pnpm exec vite --port 5173 --strictPort` in the background), run `perl -e 'alarm 300; exec @ARGV' node scripts/fidelity-shots.mjs`, then stop the server. Look at the PNGs yourself before reporting "matches".

Owns for this pass: `src/engine/stages/player/**`, `src/engine/stages/press-start/**`, matching tests, `docs/features/stages/README.md` (Stage 0 and 1 lines).

## Acceptance

In the stage-1 pair at 1280×800 and 375×812 the painting fills the frame and the hands are in Port's place and size (±10%). `pnpm verify` passes. Report "matches" or "still differs (what)".

## Owns

`src/engine/stages/player/**`, matching tests under `tests/engine/stages/player/**`, `docs/features/stages/README.md` (Stage 1 lines only).

## Report path

`/private/tmp/cursor-orch/long18_github_io-kab.19.6.txt` — only there, not under docs/.

## Known gaps

- None recorded yet.
