# Worker brief — long18_github_io-kd8.21

Status: Draft

## Contract

- Do only this bead. Do not commit, push, or run `bd close`.
- You may edit `src/engine/stages/press-start/**`, `src/engine/render/passes/frost-drive.ts`, and the frost pass files under `src/engine/render/passes/`.
- Do not edit `src/engine/stages/shipped/**`, `src/engine/stages/player/**`, `src/admin/**`, or `src/plain/**`.
- Read `/Users/long18/Desktop/Projects/Port/prototypes/layers/10-scene/subjects/hand.js` and the frost block in `scene.js` (the comment that the hand renders after the frost, and that frost grows from the centre). The running gate shows the hand behind the ice. The ice must grow from the centre: 0 is clear, 1 covers the screen. The licensed hand (`models/godot-xr-hand.glb`) stays in front of the ice and its index fingertip tracks the demo ring.
- Do not download models or copy dontlookup.app art. Every file stays at or under 200 lines.

## Goal

The opening frost spreads from the centre, and the licensed hand draws the ring in front of that ice, matching Port.

## Check

`pnpm exec vitest run tests/engine/stages/hand-demo-circle.test.ts` and `pnpm exec eslint --max-warnings 0 src/engine/stages/press-start src/engine/render/passes`. Do not run `pnpm verify`.

## Known gaps

- The loader count is a short timer, not the asset loader's percent.
