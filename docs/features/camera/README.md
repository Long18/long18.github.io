# Camera

Status: Partial — director, stage paths, and DOM slot framing (`setViewOffset`, size-based distance, narrow band, eased). Authored paths, gyro, portrait tilt, and cover flights are still open.

Scroll-driven placement on a `PerspectiveCamera`: per-stage paths, pointer rig fade, and subject framing read from the panel outline (`data-subject-slot`) with maths in `framing.ts` (Port `scene.js` block: `MIN_NARROW_SIZE` 96, `GAP` 12, `FRAME_S` 0.45, FOV 30 / 40 at 768px).

## Built

| Module | Role |
|--------|------|
| `src/engine/camera/camera-config.ts` | Default design FOV 30°, cap 40°, design aspect 16∶9 |
| `src/engine/camera/framing.ts` | `fovFor`, narrow-band goal, frame ease, `viewOffsetForFrame`, `distanceForFrame`, `distanceForSubjectFrame` |
| `src/engine/camera/subject-radius.ts` | One-shot `measureSubjectRadius` from each stage’s `subject()` assembly after build |
| `src/engine/camera/subject-slot-config.ts` | Per-stage `data-anchor` / `data-size` map from Port screens |
| `src/engine/render/subject-frame-read.ts` | DOM rectangle read on resize and stage change only |
| `src/engine/render/scene-director-subject-frame.ts` | Applies eased frame to `setViewOffset` and path-aligned distance × subject radius |
| `src/engine/render/scene-director-subject-radius.ts` | Registers per-stage radii from `StageView.subject()` (+ `mountFront`) once on build |
| `src/engine/camera/camera-path.ts` | Keyframed `{ t, position, target }` paths with smoothstep between keys |
| `src/engine/camera/apply-camera.ts` | `applyCamera` sets position, look-at, and FOV each frame without accumulating rig offset; `zoom` pulls toward the target by a share (hold looks: up to 8% shatter, 30% tunnel) |
| `src/engine/camera/rig.ts` | Pointer rig with 85–100% influence fade; reduced motion returns zero offset |
| `src/engine/render/scene-director-camera.ts` | Sample path + rig; stage swap path ease (~0.45 s); subject frame ease each frame |
| `src/engine/stages/stage-view.ts` | Optional `camera`, `subject()` (Port `fit` assembly), `frameSubject` / `subjectRadius` overrides |
| `src/engine/stages/press-start/press-start-config.ts` | Stage 0 path: 12% dolly toward the subject |
| `src/engine/stages/player/player-config.ts` | Stage 1 path: push in and rise over the hands |
| `src/engine/stages/stack/stack-config.ts` | Stage 3 `frameSubject: false` (Port `tunnel: true`; workshop/coins still in `subject()` for tests) |
| `src/engine/input/attach-pointer.ts` | Normalised pointer (−1..1) into the director rig; detach on dispose |

Reduced motion turns the rig off; scroll still drives path sampling via `localProgress` in the director.

## Tests

`tests/engine/camera/framing.test.ts`, `framing-subject.test.ts`, `framing-subject-radius.test.ts`, `camera-path.test.ts`, `apply-camera.test.ts`, `rig.test.ts`, `tests/engine/render/scene-director.test.ts`, `scene-director-subject-radius.test.ts`, `subject-frame-director.test.ts`, `subject-radius-director.test.ts`, `tests/panels/subject-outline-slot.test.tsx`, `tests/engine/input/attach-pointer.test.ts`.

## Known gaps

- Per-stage authored paths from model files are not wired yet.
- Gyroscope rig on phones is not implemented.
- Portrait tilt toward the subject (G9) is not implemented.
- Hold and tunnel cover camera flights beyond the zoom share are not integrated with core covers yet.