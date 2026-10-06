# Loader

Status: Draft (first-paint counter in `index.html`; asset groups return after M2)

Boot sequence, progress counter, and asset loading before the gate.

## First paint

| Piece | State |
|---|---|
| Backdrop gradient and static `00` counter in `index.html` (inline CSS, `svh` counter) | Built |
| Pre-rendered plain pages strip the counter (`scripts/prerender.mjs`) | Built |
| React `HudLoader` hides the static counter and draws the live value | Built |
| `experience-boot` in `critical` until `createSceneRuntime` finishes (`src/app-experience-mount.ts`) | Built |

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

## Returning visitors

The last reached stage (past the opening gate) and whether sound is muted are stored in `sessionStorage` for the tab session (`src/session/visit-memory.ts`, key `portfolio.visit`). On a reload, `attachVisitSession` in `src/app-experience-mount.ts` restores mute through `setSound`, waits until loading finishes, then calls the existing `jumpTo` intent so the opening gate is skipped and the timeline lands on that stage. Plain mode and `?experience` / `?plain` on the home path are unchanged; a first visit with empty storage still goes through the loader and gate.

## Rules

- Do not dispose a shared cached texture after a single stage teardown: consequence is a second stage still bound to the same GPU resource uses an already-disposed `Texture` and renders black or throws in WebGL.
- Do not bind a caller `AbortSignal` to the global in-flight texture load: consequence is one stage abort fails loading for every other waiter on that URL.
- Do not leave the stage upload queue running after the scene director disposes: consequence is idle `initTexture` callbacks touch a torn-down renderer.

Scene directors must call `createStageAssetBinder(…).dispose()` from their own `dispose` (see `src/engine/render/scene-director.ts` — orchestrator-owned until wired).

## Known gaps

- Group weights are uniform (1); no per-milestone tuning yet
- Atlas tiling and hidden warm-up render are not implemented
- Offline / cache behaviour not designed (session resume is in-tab only)
- Stage model/texture files are checked in CI via `tests/engine/assets/configured-public-assets.test.ts` (paths from `listConfiguredPublicAssetRelPaths()`)