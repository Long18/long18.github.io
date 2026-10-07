Status: fail (code changed, checks not run)
BEAD: long18_github_io-kd8.14

FILES: src/engine/stages/stack/subjects/coin-ring-subject.ts, src/engine/stages/stack/stack-view-scrub.ts

COMMANDS: none succeeded. `pnpm exec tsc --noEmit`, eslint and vitest were denied (no approval surface in this session).

METRICS:
- typecheck: not run
- lint: not run
- unit: not run
- verify: skipped

NOTES:
- The coin ring now follows Port `portVfx.coinRing` as used by `prototypes/layers/10-scene/subjects/stack.js`. Each orbit has a tilt group with a spinner inside, and the coins sit on the spinner.
- Each coin calls `lookAt` on the camera, then wobbles ±0.5 rad, so the mark faces the viewer. Before, each coin turned with its orbit angle and tilt, so the face was often seen edge-on or at a steep slant, which made the mark blurry and unreadable.
- Coins are spaced evenly within their own orbit (`slot / count`), as Port does, instead of across all coins, so coins on the same orbit no longer clump together.
- A coin rides out from the centre (orbit radius × pop) and grows from 0.1 to 1, the same as Port. A hot coin scales ×1.45.
- A poke turns the coin over once in 0.7 s, timed by the stage clock. The wave starts each coin 0.05 s after the one before. Before, a poke added a fixed π, which left the coin showing its back. Under reduced motion the clock stands still and the turn does nothing.
- `CoinRingPoseParams` has a new `time` field, which `applyStackScrub` passes.

ASK: none

## Known gaps

- No stack test exists under `tests/`, and the brief allowed editing only an existing one, so no new test was written. The face-the-camera pose is untested.
- Typecheck, lint, unit tests and `pnpm verify` were not run. They need approval, and this session cannot grant it.
- Nobody has looked at the stage in a browser or compared it with Port at 1440 or 500 wide.
- Multi-glyph clusters on one coin (Port `icons` + `marks`, for example vIbEcOdE) are not drawn. Only one icon or one set of letters is.
- The hot lift switches on and off at once. Port eases it over 0.12 s.
- Coin size (`coinRadius` 0.15) and face artwork (512 px canvas, icon at 120/256) already matched Port and were left unchanged.
