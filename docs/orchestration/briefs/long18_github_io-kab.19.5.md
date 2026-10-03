# Worker brief — long18_github_io-kab.19.5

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
- Other workers run in parallel on `src/engine/stages/player/**` and `src/admin/**`. Touch ONLY the files listed under "Owns". If `pnpm verify` fails only in files you do not own, wait 60 s, rerun once, then report naming them and judge your slice by `pnpm exec vitest run <your tests>`, `pnpm exec eslint <your files> --max-warnings 0` and `node scripts/check-file-length.mjs`.
- Run `pnpm verify` with a watchdog: `perl -e 'alarm 600; exec @ARGV' pnpm verify`. Lint fails on any warning.
- Specs are in `/Users/long18/Desktop/Projects/Port` (read-only). Match the prototype's numbers exactly. Nothing created inside the frame loop; `teardown` releases what the stage made.
- Stop any server you start before you exit.

## Bead

`long18_github_io-kab.19.5` — Stage 0 shows a giant primitive hand instead of the clay GLB hand

## Goal

`evidence/fidelity/gate-1280x800-pair.png` (run `perl -e 'alarm 300; exec @ARGV' node scripts/fidelity-shots.mjs`, see `docs/operations/fidelity.md`): Port (left) shows the clay hand (`public/models/godot-xr-hand.glb`) pointing at the ring from lower right, about a third of the screen high. v4 (right) shows the primitive fallback hand from `src/engine/stages/press-start/subjects/hand-subject.ts`, so large it fills the centre column.

1. Find why the GLB hand is not shown: check the network/console in a Playwright run of `vite preview` (an earlier worker saw a 503 on the GLB), the URL built in `src/engine/assets/asset-urls.ts` against the base path, and how `hand-model-subject.ts` swaps in when the model loads. Fix the cause.
2. Size and place the hand per Port `prototypes/layers/10-scene/subjects/hand.js` and `scene.js` (`fit()`, Stage 0 pose). The fallback primitive, if it is still shown while loading, uses the same size and place.
3. Test first where the cause is testable (URL building, swap on load, scale formula).

## Second pass (reopened)

The first pass reported "matches", but the regenerated `gate-1280x800-pair.png` still shows the primitive box hand. Orchestrator probe: `/models/godot-xr-hand.glb` returns 200, and parsing it with `GLTFLoader` throws `setMeshoptDecoder must be called before loading compressed files`. Every model in `public/models` is meshopt-compressed; Port sets it in `prototypes/layers/10-scene/scene.js` (`new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)`). v4's `src/engine/assets/model-loader.ts` (`parseGltf`) never does, and `buildHandModelSubject` swallows the error and returns the primitive.

1. Failing test first: parsing a meshopt-compressed GLB (use `public/models/godot-xr-hand.glb` from disk, or assert the loader is configured with a meshopt decoder) must succeed.
2. Fix `parseGltf` to use `MeshoptDecoder` from `three/examples/jsm/libs/meshopt_decoder.module.js` (ships with `three`; no new package). Create the loader once, not per call.
3. Make the fallback visible: when the model path fails, log one `console.warn` with the URL and error in development builds only, so a silent fallback cannot hide this again.
4. Then re-check size and place against Port (`hand.js` lines 111–123: scale `visible * 0.5 / length`, position on the ray at `ctx.distance`, sink `HAND_DROP * visible`). Judge from the regenerated PNG yourself; report "still differs" unless the clay model is visible in your own shot.

## Acceptance

In the gate pair at 1280×800 and 375×812, the v4 hand is the clay model, in Port's place and size (±10%). `pnpm verify` passes. Report "matches" or "still differs (what)".

## Owns

`src/engine/stages/press-start/**`, `src/engine/assets/asset-urls.ts` and the loader file that fetches models if the bug is there, matching tests, `docs/features/stages/README.md` (Stage 0 lines only).

## Report path

`/private/tmp/cursor-orch/long18_github_io-kab.19.5.txt` — only there, not under docs/.

## Known gaps

- None recorded yet.
