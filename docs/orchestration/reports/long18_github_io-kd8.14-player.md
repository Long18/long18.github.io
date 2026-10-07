# Worker report — long18_github_io-kd8.14 (player)

Status: fail (code changed; typecheck, lint and tests not run, because this session could not get approval to run them)
Bead: long18_github_io-kd8.14 (player slice; not closed)
Scope: `src/engine/stages/player/**`

## Goal

Stage 1 matches Port `prototypes/layers/10-scene/subjects/player.js`. Two licensed hands (`godot-xr-hand.glb`) reach toward each other, and the KayKit knight stands on a grass slab between them on a paper field. No painted plates are mounted. The hands are not baked.

## Change

- Hands (carried over from the earlier pass in this working tree): the curl rig exposes its rest-pose frame (`HandCurlRig.along`, `back`). `pivotHandAtMiddleKnuckle` and the knit sleeve use that frame, so each hand points along its aim ray toward the meeting point. The left hand is clay, the right hand is ink knit, and both sleeves are yellow knit. The bob runs along the aim ray. The curl stays live: `pose(curl, time)` runs every frame, and nothing is baked.
- Knight (`knight-model-subject.ts`): the grass tile is flattened to a slab like Port `tile` (height `0.18 ×` footprint). Tile and knight are wrapped with `fitAssembly` (Port `fit`, radius 1) and tilted `0.12` rad, so `sizeShare × unit` sizes them as Port `KNIGHT_SIZE × frame.unit` does. Before this, the raw model was scaled by that factor and rendered far larger than Port. Only the knight turns toward the viewer, and the tile wobbles on its own. The hop is `0.15 ×` the fitted radius.
- Knight placement (`player-view-pose.ts`): the knight sits `0.02 × frame.h` below the meeting point, as in Port, instead of `0.02 × unit`. Both knight subjects take the dropped `meetY`.
- Camera: `posePlayerCamera` (`player-view-pose.ts`) ports `view(cam)`. It pushes in and rises with the hands' closeness, breathes slowly, and looks at `meet × 0.35`. `createPlayerView` runs it through `driveCamera` and poses again, so the camera-attached backdrop is not one frame behind.
- Paper field (`backdrop-subject.ts`): the four flat layers are now paper and paper-sunk instead of yellow accent hills. `buildBackdropModelSubject` (the `s1-*` plates) is still not called.

## Checks

- `npx tsc --noEmit`, `npx eslint --max-warnings 0 src/engine/stages/player` and `npx vitest run tests/engine`: **not run**. Every command was denied, because the session had no approval surface. Status is `fail` until these pass.
- Reviewed by hand: imports resolve (`fitAssembly` from `src/engine/stages/stack/fit-assembly.ts`), and `player-view.ts` is 199 lines.
- No before/after screenshot was taken.

## Known gaps

- No existing unit test covers the player stage, and creating one in `tests/` was out of scope. A glb probe for the hand frame and the knight's fitted radius should become `tests/engine/stages/player-hands.test.ts`.
- The camera does not apply the pointer rig (`rig.x`, `rig.y`, `ctx.rigInfluence`) from Port `view(cam)`.
- Port's soft shadow blob under the fitted knight is not drawn.
- `knight-model-subject.ts` imports `fitAssembly` from the stack stage folder. Moving it to a shared stage helper is outside this scope.
- `docs/features/stages/README.md` still describes the painted backdrop and a `syncCamera` hook. Both are out of date, and the brief forbids editing that file.
- The primitive fallbacks (`hands-subject.ts`, `knight-subject.ts`) are not fitted like the models.
- Phone LV 02–05 is still open.
