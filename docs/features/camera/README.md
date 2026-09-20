# Camera

Status: Built (director + stage paths)

Framed field of view, per-stage path sampling, pointer rig fade, and scroll-driven placement on a `PerspectiveCamera`. Authored model paths land in later milestones; coded keyframes stand in for framed stages and Stage 1.

## Built

| Module | Role |
|--------|------|
| `src/engine/camera/camera-config.ts` | Default design FOV 30°, cap 40°, design aspect 16∶9 |
| `src/engine/camera/framing.ts` | `fovFor` widens vertical FOV below the design aspect up to the cap |
| `src/engine/camera/camera-path.ts` | Keyframed `{ t, position, target }` paths with smoothstep between keys |
| `src/engine/camera/apply-camera.ts` | `applyCamera` sets position, look-at, and FOV each frame without accumulating rig offset; `zoom` pulls toward the target by a share (hold looks: up to 8% shatter, 30% tunnel) |
| `src/engine/camera/rig.ts` | Pointer rig with 85–100% influence fade; reduced motion returns zero offset |
| `src/engine/render/scene-director-camera.ts` | Each frame: sample active `StageView.camera` (or default dolly), rig step, framing ease on stage swap (~0.45 s) |
| `src/engine/stages/stage-view.ts` | Optional `camera` on each view |
| `src/engine/stages/press-start/press-start-config.ts` | Stage 0 path: 12% dolly toward the subject |
| `src/engine/stages/player/player-config.ts` | Stage 1 path: push in and rise over the hands |
| `src/engine/input/attach-pointer.ts` | Normalised pointer (−1..1) into the director rig; detach on dispose |

Reduced motion turns the rig off; scroll still drives path sampling via `localProgress` in the director.

## Tests

`tests/engine/camera/framing.test.ts`, `camera-path.test.ts`, `apply-camera.test.ts`, `rig.test.ts`, `tests/engine/render/scene-director.test.ts` (camera follow, rig stability, reduced motion, framing ease), `tests/engine/input/attach-pointer.test.ts`.

## Known gaps

- Per-stage authored paths from model files are not wired yet.
- Gyroscope rig on phones is not implemented.
- Portrait tilt toward the subject (G9) is not implemented.
- Hold and tunnel cover camera flights beyond the zoom share are not integrated with core covers yet.
- `App` does not call `bindPointer` yet; wire with the canvas in the panels bead.