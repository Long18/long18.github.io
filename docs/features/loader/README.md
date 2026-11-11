# Loader

Status: Built (real critical boot units; repeat-visit fast path)

Boot sequence, progress counter, and asset loading before the gate.

The loading screen copies Zero University (D41): a deep green field and a white counter in the lower left that runs from 99 down to 0 (`hud-loader.tsx`, `loader.css`, colours `--zero-green-*`). The word, the coins and the loader mini-game of the earlier design are gone; `index.html` still paints its own first-paint counter until it is aligned.

## First paint

| Piece | State |
|---|---|
| Backdrop gradient and static `000` counter (three digits, `formatLoadCount`) in `index.html` (inline CSS, `svh` counter) | Built |
| Pre-rendered plain pages strip the counter (`scripts/prerender.mjs`) | Built |
| React `HudLoader` hides the static counter and draws the live value | Built |
| Critical boot units until gate opens (`createExperienceBootLoading` in `src/engine/core/experience.ts`) | Built |

## 1. Scope

Weighted progress, tweened counter, wait cap, and optional extra units per `docs/foundation/architecture.md`. HUD reads `loadProgress` and `phase === 'loading'` (including per-stage pins after the gate).

## 2. Critical boot units (Wave 3)

Registered in `createExperienceBootLoading` (`src/engine/core/loading/experience-boot-loading.ts`) on the `critical` group with default weight **1**:

| Id | Constant | Marked done when |
|---|---|---|
| `boot:fonts` | `BOOT_FONTS` in `boot-unit-ids.ts` | `document.fonts.ready` (or immediately) in `src/app/boot-app.tsx` via `loadDone` |
| `boot:stage-host` | `BOOT_STAGE_HOST` | `sceneReady` intent after first `StageHost` show |
| `boot:world` | `BOOT_WORLD` | World canvas chunk mounted in `src/app/stage-host.tsx` |

Empty groups count as 100%. Weighted progress is Σ(weight × contribution) / Σ(weight), mapped to 0–100 for `loadProgress` (`loading-state.ts`, `loading-display.ts`). The gate opens once `bootGateOpen()` is true (critical complete **or** **8000 ms** wait cap in `wait-cap.ts`) **and** the tweened counter has reached 100 (`stepExperience` in `experience-step.ts`), not on a fixed timer. About 1.2 s after the last critical unit on a first visit.

Intents: `loadAdd` / `loadDone` on `Experience` for extra entries (stage assets, textures) with optional `group` and `weight`.

## 3. Tween and display

| Piece | Location | Notes |
|---|---|---|
| Progress tween | `progress-tween.ts` | Time constant **0.22 s**; monotonic toward target; snaps once within half a unit |
| Fast visit tween | `experience-boot-loading.ts` | **0.07 s** when `fastVisit` is true (reaches 99.5 in under 400 ms) |
| Display | `loading-display.ts` | Tweened `loadProgress`; boot gate + stage pin for snapshot phase |

## 4. Repeat visits

`readFastVisit()` in `src/store/experience-store.ts` returns true when either:

- `sessionStorage` already has `portfolio.loaded:v1` (set when phase leaves `loading` via `markLoaded()`), or
- Navigation is `reload` or `back_forward` **and** `transferSize === 0` with `decodedBodySize > 0` (served from HTTP cache).

`Experience` is constructed with `{ fastVisit: readFastVisit() }` for a shorter tween. First visits still run all three boot units; cached repeat loads target under **400 ms** per design §14 (owner has not benchmarked on device).

## 5. DOM loader and gate

`HudLoader` (`src/hud/hud-loader.tsx`): five `InkCoin` marks (`src/hud/loader-coins.tsx`, one lit per 20% via `coinsShown` in `src/hud/gate-meter.ts`) above a three-digit counter. `LoaderWord` (`src/hud/loader-word.tsx`) scrambles the word `hud.loader.word` in (`scrambleTo`) and raises the unit line through a mask (`revealLines`); both replay when loading ends. When phase leaves `loading`, the paper covers the world for `--duration-slow`, then the whole panel lifts off over `--duration-curtain` with a paper arc trailing its lower edge (CSS transform, no scribble). Reduced motion hides the panel at once and shows the end state. In the drop game the word, unit line and arc are hidden. `HudGate` (`src/hud/hud-gate.tsx`) is the hold pill. Press-start shows name and role in the DOM; the world set draws the trio and fountain.

### Drop game (while loading)

Owner brief: a bit of game-like interaction while loading. `WorldCanvas` requests the world chunk at mount (no longer after a frame). Once the world has drawn its first frame and `GAME_DELAY_MS` (450 ms) has passed, and the phase is still `loading`, it sets `html[data-loader-game]`: `loader.css` turns the paper clear, moves the coins and `%` counter to the bottom-left corner and shows a hint (`hud.loader.hint`). Until then only the counter shows, as before.

| Piece | Location |
|---|---|
| Tap handling (window `pointerdown`, only in phase `loading`), fixed-step loop | `src/engine/world/loader-game/loader-game-input.ts` |
| Pooled bodies (12), colour cycle yellow, blue, red, ring replacement | `loader-drops.ts` |
| Pure step: gravity, ground bounce, keep-out circles, circle separation | `loader-physics.ts` |
| Pure ray vs bounding sphere pick | `loader-pick.ts` |
| Soft synthesised squeak (own `AudioContext`, only when `soundOn`) | `loader-squeak.ts` |

A tap on a person makes it hop and squeak; a tap elsewhere drops a new one above the tapped ground x. When loading ends the people stay and stand with the press-start crowd (see the world README). Reduced motion: no game and the loader stays opaque. Known gaps: the squeak has its own audio context, not the stage bed's; a drop landing off-screen on narrow viewports is not steered back into view.

- Do not allocate in `stepDrops` or the loader frame: bodies and poses are pooled at creation.
- Do not show the clear loader before the world has drawn: the paper must hide the unbuilt set.

## 6. Stage and asset loading (unchanged)

| Piece | Location |
|---|---|
| Groups | `loading-state.ts` — `critical`, `stage:<id>`, `late:<id>` |
| Asset fetch | `src/engine/assets/loader.ts` |
| Models / textures | `model-loader.ts`, `texture-loader.ts` |
| Stage assets | `src/engine/render/stage-assets.ts` |
| Upload queue | `upload-queue.ts` |

Returning tab session stage jump still uses `portfolio.visit` in `src/session/visit-memory.ts` (separate from `portfolio.loaded:v1`).

## Rules

- Do not open the gate on `bootGateOpen()` alone: the counter freezes mid-count when the phase leaves `loading`.
- Do not draw the loader screen on a repeat visit: coming back from a project (the back link or the back button) flashed `00`, the word and the curtain for a few frames. `fastVisit` (exported by `src/store/experience-store.ts`) makes `HudLoader` render nothing, an inline script in `index.html` sets `html[data-fast]` from the same session flag so the static counter stays off, and `PlainScreen` leaves the static counter hidden when it unmounts (BootApp shows it only during its own loading phase).

- Do not dispose a shared cached texture after a single stage teardown: a second stage still bound to the same GPU resource renders black or throws.
- Do not bind a caller `AbortSignal` to the global in-flight texture load: one stage abort fails every waiter on that URL.
- Do not leave the stage upload queue running after the scene director disposes.

## Known gaps

- Group weights beyond the three boot ids are still uniform (1); no per-milestone tuning yet.
- Atlas tiling and hidden warm-up render are not implemented.
- Offline / cache behaviour beyond the fast-visit heuristic is not fully designed.