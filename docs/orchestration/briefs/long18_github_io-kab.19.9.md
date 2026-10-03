# Worker brief — long18_github_io-kab.19.9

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
- Other workers run in parallel on `src/engine/stages/press-start/**`, `src/engine/stages/player/**`, `src/engine/stages/shipped/**`, `src/engine/stages/stack/**`, `src/engine/assets/**`, `src/hud/**` and `src/admin/**`. Touch ONLY the files listed under "Owns". If `pnpm verify` fails only in files you do not own, wait 60 s, rerun once, then report naming them and judge your slice by `pnpm exec vitest run <your tests>`, `pnpm exec eslint <your files> --max-warnings 0` and `node scripts/check-file-length.mjs`.
- Run `pnpm verify` with a watchdog: `perl -e 'alarm 600; exec @ARGV' pnpm verify`. Lint fails on any warning.
- Specs are in `/Users/long18/Desktop/Projects/Port` (read-only). Match the prototype's numbers exactly. Nothing created inside the frame loop; `teardown` releases what the stage made.
- Shots: the dev server on `http://localhost:5173` is shared; do not start another. Other workers' half-saved files can show a Vite error overlay in a shot: wait 60 s and shoot again. Stop any server you start before you exit.

## Bead

`long18_github_io-kab.19.9` — Stage 5 map: washed-out colours, no yellow pins, no category chips

## Goal

`evidence/fidelity/stage-5-explore-1280x800-pair.png` (run `perl -e 'alarm 300; exec @ARGV' node scripts/fidelity-shots.mjs`, see `docs/operations/fidelity.md`): Port (left) shows the watercolour town map saturated edge to edge, a yellow pin with a white halo on each project, and a chip row ("ALL 26", categories) at the top right. v4 (right) shows the same map faded/whitewashed, pins barely visible, no chip row.

1. The shots script clicks `List` for Stage 5 (`scripts/fidelity-shots.mjs`), so the v4 shot shows the list overlay; Port's screen is the map. Change the Stage 5 capture to the map view (keep a separate `stage-5-explore-list` capture only if Port has a list screen to pair it with). Keep the script's structure; do not grow it past what it needs.
2. Read Port `prototypes/layers/10-scene/subjects/map.js`, `prototypes/shared/explore.js`, `scene.js` (Stage 5) and `prototypes/screens/stage-5-explore.html`. Find why v4's map is washed out (material/tone mapping/colour space on the map texture, a fog or overlay at this beat) and why pins are faint (size, colour, halo, depth).
3. Category chips: if Port draws them as DOM over the map, check whether v4 already has the component under `src/panels/**` or `src/engine/stages/explore/**`; if it exists but is hidden, fix that; if it does not exist, report ASK with the Port file that defines it (do not build a new panel in this bead).
4. Test first for what is testable (texture colour space setting, pin style config, map-mode default).

## Acceptance

In the stage-5 pair (map view) at 1280×800 and 375×812 the map colours, pins and chip row match Port (±10% on pin size/place). `pnpm verify` passes. Report per size "matches" or "still differs (what)".

## Owns

`src/engine/stages/explore/**`, `scripts/fidelity-shots.mjs` (Stage 5 capture only), `docs/operations/fidelity.md` (Stage 5 row), matching tests under `tests/engine/stages/explore/**`, `docs/features/stages/README.md` (Stage 5 lines only).

## Report path

`/private/tmp/cursor-orch/long18_github_io-kab.19.9.txt` — only there, not under docs/.

## Known gaps

- None recorded yet.
