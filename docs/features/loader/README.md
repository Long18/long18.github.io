# Loader

Status: In progress (core groups, progress tween, wait cap, model/texture loaders, upload queue)

Boot sequence, progress counter, and asset loading before the gate.

## 1. Scope

Loading groups, weighted progress, tweened counter, wait cap, and upload queue per `docs/foundation/architecture.md`. HUD reads `loadProgress` and `phase === 'loading'` (including per-stage pins).

## 2. Built in core

| Piece | Location | Notes |
|---|---|---|
| Groups | `src/engine/core/loading/loading-state.ts` | `critical`, `stage:<id>`, `late:<id>`; per-entry `weight` (default 1) |
| Group progress | same | Empty group counts as 100% |
| Stage ready | same | `stage:<id>` complete; `late:<id>` does not block |
| Weighted progress | same | Σ(weight × contribution) / Σ(weight), 0–100 |
| Progress tween | `src/engine/core/loading/progress-tween.ts` | Time constant **0.22 s**; monotonic 0→100 |
| Wait cap | `src/engine/core/loading/wait-cap.ts` | **8000 ms**; opens when critical is done or time elapses |
| Display | `src/engine/core/loading/loading-display.ts` | Tweened `loadProgress`; boot gate + stage pin for snapshot phase |
| Asset fetch | `src/engine/assets/loader.ts` | `loadAsset(url, loading, { group, signal })` |
| Asset URLs | `src/engine/assets/asset-urls.ts` | Logical ids → `public/models` and `public/art` paths under `BASE_URL` |
| Models | `src/engine/assets/model-loader.ts` | `loadModel(id, …)`; one in-flight load per URL, `SkeletonUtils` clone per stage |
| Textures | `src/engine/assets/texture-loader.ts` | `loadTexture(id, …)`; sRGB; GPU upload via queue when a renderer is bound |
| Stage assets | `src/engine/render/stage-assets.ts` | Per-stage `ctx.assets` on the stage loading group |
| Upload queue | `src/engine/assets/upload-queue.ts` | Idle scheduler injection; `flush()` before stage show |

## 3. Numbers

- Wait cap: **8000 ms**
- Tween time constant: **0.22 s** (frame-rate-independent exponential ease toward target)
- Default entry weight: **1**; default group: **critical**

## Known gaps

- Group weights are uniform (1); no per-milestone tuning yet
- Atlas tiling and hidden warm-up render are not implemented
- Offline / cache behaviour not designed