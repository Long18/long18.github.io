# Worker brief — long18_github_io-kab.19.7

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
- Other workers run in parallel on `src/engine/stages/press-start/**`, `src/engine/stages/player/**`, `src/engine/stages/stack/**`, `src/engine/stages/explore/**`, `src/engine/assets/**`, `src/hud/**` and `src/admin/**`. Touch ONLY the files listed under "Owns". If `pnpm verify` fails only in files you do not own, wait 60 s, rerun once, then report naming them and judge your slice by `pnpm exec vitest run <your tests>`, `pnpm exec eslint <your files> --max-warnings 0` and `node scripts/check-file-length.mjs`.
- Run `pnpm verify` with a watchdog: `perl -e 'alarm 600; exec @ARGV' pnpm verify`. Lint fails on any warning.
- Specs are in `/Users/long18/Desktop/Projects/Port` (read-only). Match the prototype's numbers exactly. Nothing created inside the frame loop; `teardown` releases what the stage made.
- Shots: the dev server on `http://localhost:5173` is shared; do not start another. Other workers' half-saved files can show a Vite error overlay in a shot: wait 60 s and shoot again. Stop any server you start before you exit.

## Bead

`long18_github_io-kab.19.7` — Stage 2 panes: Port's large panes spilling off the lower frame vs v4's small centred cluster

## Goal

`evidence/fidelity/stage-2-shipped-1280x800-pair.png` (run `perl -e 'alarm 300; exec @ARGV' node scripts/fidelity-shots.mjs`, see `docs/operations/fidelity.md`): Port (left) shows a few large game panes filling the lower half of the frame, tilted and spilling past the left, right and bottom edges, under two warm spotlight cones. v4 (right) shows more, smaller panes clustered mid-frame, plus curtains and a floor that Port does not show at this beat.

1. Read Port `prototypes/layers/10-scene/subjects/game.js`, `scene.js` (Stage 2 entries) and `prototypes/screens/stage-2-shipped.html`. List each number v4 differs on (pane count, size, positions, tilt, spread, camera/framing for Stage 2, backdrop layers).
2. Test first for the layout maths you change (pane placements in, positions/sizes out).
3. Match Port: pane size, count, spread and tilt; remove or hide layers Port does not show at this beat only if they are Stage 2's own (do not change shared render passes).

## Acceptance

In the stage-2 pair at 1280×800 and 375×812 the panes are Port's size and place (±10%). `pnpm verify` passes. Report per size "matches" or "still differs (what)".

## Owns

`src/engine/stages/shipped/**`, matching tests under `tests/engine/stages/shipped/**`, `docs/features/stages/README.md` (Stage 2 lines only).

## Report path

`/private/tmp/cursor-orch/long18_github_io-kab.19.7.txt` — only there, not under docs/.

## Known gaps

- None recorded yet.
