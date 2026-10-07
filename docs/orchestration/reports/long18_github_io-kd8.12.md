# Worker report: long18_github_io-kd8.12 (opening loader and gate hand)

Status: partial (code done; full verify and a browser check were blocked by tool permissions)

BEAD: long18_github_io-kd8.12 (not closed)

## What changed

- `src/engine/stages/press-start/press-start-view.ts` (200 lines): `mountFront` only records the front scene. `update` moves the hand there with `mountPressStartHandFront` once `pressStartDemoArmed()` is true, which `mountPortScene` sets in the `gate` phase. While loading, the hand stays under the stage root in the main scene, behind the frost that grows from the centre with `loadProgress` (`frost-drive.ts`, unchanged). `pointer` flips y, because `attachPointer` is y-up and `fingertipWorldFromNdc` and the demo ring are y-down, as in Port `hand.js`.
- `src/engine/render/mount-port-scene.ts`: calls `director.bindPointer(canvas)` after build. Before this the pointer never reached the hand, the camera rig or the frost cursor. It also reports `strokeDrawing` while a press held at the gate did not start on a button, link or input, so the frost trail clears under the fingertip (Port `data-drawing`).
- `src/engine/input/attach-pointer.ts`: listens for `pointermove` on the window and measures against the target, because the HUD covers the canvas (Port listens on the window too).
- `tests/engine/stages/press-start-front.test.ts`: the hand is under the stage root after build and a frame, and in the front scene with `userData.stageId = 'press-start'` once the gate arms. Before the fix, `mountFront` moved the hand straight away, so the first assertion fails.
- `docs/features/stages/README.md`: the press-start paragraph describes the layering, the pointer and the drawing, with the rule "do not mount the hand in front at build time".

## Commands

- `pnpm vitest run tests/engine/stages/press-start-front.test.ts`: pass (1/1). The first run used `update(dt)` with one argument; typecheck caught it and the test now passes `0` for speed.
- `pnpm run typecheck`: pass
- `pnpm run lint`: pass
- `pnpm verify`, `pnpm vitest run` (full suite), `node scripts/check-file-length.mjs`: denied by the session's permission gate, not run
- `press-start-view.ts` line count from `wc -l`: 200

## Metrics

- typecheck: pass
- lint: pass
- unit: pass (new test only; re-run after the typecheck fix was blocked)
- verify: skipped (blocked)

## Known gaps

- The circle is not recognised as a pass. The store's `ExperienceSnapshot` and its intents have no stroke, so drawing clears the frost but does not open the gate; the hold button does. `src/engine/core/gates/circle-stroke.ts` and the `strokeSample` and `strokeEnd` handlers in `engine-intents.ts` exist, but the app store does not use them.
- Not seen in a browser. The layering, the y flip and the trail under the fingertip are checked by reasoning and the unit test only.
- `pnpm verify` and the full unit suite were not run, and neither was the new test after the typecheck fix.
- The spark does not grow while drawing (Port grows it with `energy`); `glow` still follows the scrub's drawing beat and pokes only.
- Binding the pointer also turns on the camera rig and stage `pointer` hooks for every stage under `mountPortScene`; other stages were not checked for y direction.
