# Worker brief — long18_github_io-kab.19.8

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
- Other workers run in parallel on `src/engine/stages/press-start/**`, `src/engine/stages/player/**`, `src/engine/stages/shipped/**`, `src/engine/stages/explore/**`, `src/engine/assets/**`, `src/hud/**` and `src/admin/**`. Touch ONLY the files listed under "Owns". If a model (e.g. the KayKit hexagon tile) does not load at all, that is the asset loader's job (kab.19.5 is editing `src/engine/assets/**` now): note it and work with what loads. If `pnpm verify` fails only in files you do not own, wait 60 s, rerun once, then report naming them and judge your slice by `pnpm exec vitest run <your tests>`, `pnpm exec eslint <your files> --max-warnings 0` and `node scripts/check-file-length.mjs`.
- Run `pnpm verify` with a watchdog: `perl -e 'alarm 600; exec @ARGV' pnpm verify`. Lint fails on any warning.
- Specs are in `/Users/long18/Desktop/Projects/Port` (read-only). Match the prototype's numbers exactly. Nothing created inside the frame loop; `teardown` releases what the stage made.
- Shots: the dev server on `http://localhost:5173` is shared; do not start another. Other workers' half-saved files can show a Vite error overlay in a shot: wait 60 s and shoot again. Stop any server you start before you exit.

## Bead

`long18_github_io-kab.19.8` — Stage 3: island props missing and stray grey chips in the tunnel

## Goal

`evidence/fidelity/stage-3-stack-1280x800-pair.png` (run `perl -e 'alarm 300; exec @ARGV' node scripts/fidelity-shots.mjs`, see `docs/operations/fidelity.md`): the golden tunnel now matches. Port (left) also shows the workshop island (a forge and a small house on a yellow-green hexagon tile) at the right edge and a paper card at the lower left. v4 (right) shows no island and two flat grey chips floating in the upper right.

1. Read Port `prototypes/layers/10-scene/subjects/stack.js`, `island.js`, `scene.js` (Stage 3) and `prototypes/screens/stage-3-stack.html`. Find where v4 builds (or fails to build) the island and what the grey chips are (an untextured card or chip material?).
2. Test first: the island and card exist in the stage view after `enter`, at Port's positions/scales; chips use their textured material.
3. Match Port placement, scale, materials and the tunnel-flight framing (`frameSubject: false` stays).

## Acceptance

In the stage-3 pair at 1280×800 and 375×812 the island and card show in Port's place and size (±10%) and no untextured grey chips remain. `pnpm verify` passes. Report per size "matches" or "still differs (what)".

## Owns

`src/engine/stages/stack/**`, matching tests under `tests/engine/stages/stack/**`, `docs/features/stages/README.md` (Stage 3 lines only).

## Report path

`/private/tmp/cursor-orch/long18_github_io-kab.19.8.txt` — only there, not under docs/.

## Known gaps

- None recorded yet.
