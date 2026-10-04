# Worker brief — long18_github_io-kab.19.11

Status: Draft

## Worker contract

- Do only the bead task named. Do not expand scope. Do not use thinking/reasoning mode. Execute → test → report in the STATUS/METRICS shape from `docs/orchestration/orchestrator-brief.md`.
- If blocked, stop and return ASK. No command over 10 minutes, no task over 30 minutes. Do not install browsers or packages. Do not commit or push.
- Claim with `bd update <id> --claim`. Do NOT close the bead: the orchestrator closes it after looking at the shots.
- Other workers edit `src/engine/stages/stack/**`, `src/engine/stages/timeline/**`, `src/panels/explore/**` now. Touch ONLY "Owns". If `pnpm verify` fails only outside Owns, wait 60 s, rerun once, then report the files.
- Run `perl -e 'alarm 600; exec @ARGV' pnpm verify`. Lint fails on any warning.
- A dev server is already running on `http://localhost:5173` for everyone. Do not start or stop one. Shoot only your pair: `FIDELITY_ONLY=gate perl -e 'alarm 200; exec @ARGV' node scripts/fidelity-shots.mjs`.
- Never write "matches" in the report. Report the numbers and the PNG paths; the orchestrator judges the pictures.

## Bead

`long18_github_io-kab.19.11` — Stage 0 clay hand renders as stretched white shards

## Facts already measured (do not re-measure)

- The GLB loads (meshopt decoder is set). At 13:54 the hand rendered clean but open-palmed. Since the "gate" curl preset in `src/engine/stages/player/subjects/hand-curl-rig.ts` (`buildHandCurlRig(model, 'gate')`, called from `src/engine/stages/press-start/subjects/hand-model-subject.ts`) the gate shot shows long white shards.
- Skinning is NOT stretched: in model space, after the gate preset, the farthest skinned vertex is 0.206 from the wrist with hand length 0.203. So the shards come from placement/camera (likely the hand crossing the camera near plane, 0.1, or very large scale), not from the bends.
- `bend()` matches Port `prototypes/layers/10-scene/subjects/hand.js` line for line. Port computes `toMiddle` (thumb target) AFTER curling Middle/Ring/Little; v4 computes it before. Fix that order to match Port.

## Steps (mechanical)

1. In the running page, log once (dev only, remove before reporting) for the gate hand: `camera.near`, camera-to-group distance, `group.scale.x`, the group's world bounding-sphere radius, and the scene the hand is in (front scene or stage root). Put the numbers in NOTES.
2. Compare with Port: Port places the group on the pointer ray at `ctx.distance` and scales it by `visible * 0.5 / length` where `length` is the tip-to-wrist distance measured AFTER the bends (v4 uses `rig.handLength`, measured before). Make v4 do the same, and make sure the whole hand stays beyond the near plane (if Port's numbers would cross it, report the numbers and ASK).
3. Shoot the gate pair at both sizes after each change. Keep the change that removes the shards. Tests first for any pure maths you change (length after bends, toMiddle order).

## Owns

`src/engine/stages/press-start/**`, `src/engine/stages/player/subjects/hand-curl-rig.ts`, `src/engine/stages/player/subjects/hand-sleeve-mesh.ts`, matching tests.

## Report path

`/private/tmp/cursor-orch/long18_github_io-kab.19.11.txt` — only there.

## Known gaps

- None recorded yet.
