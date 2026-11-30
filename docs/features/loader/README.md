# Loader

Status: Built (real critical boot units; repeat-visit fast path)

Boot sequence, progress counter, and asset loading before the gate.

The loading screen copies Zero University (D41): a dark field glowing yellow from the bottom in the lineage palette (D47) and a white counter in the lower left that runs from 99 down to 0 (`hud-loader.tsx`, `loader.css`, colours `--loader-field-*`). The word, the coins and the loader mini-game of the earlier design are gone; `index.html` still paints its own first-paint counter until it is aligned.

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

`HudLoader` (`src/hud/hud-loader.tsx`) is Zero's loading screen (D41) in the lineage palette (D47): a dark field with a yellow glow and a white counter in PP Supply Sans that steps down in threes (`99 - floor(progress * 33) * 3`), as Zero's does, sized as Zero's canvas text (180/1080 of the screen height, weight 700, 40/1920 from the left, 40/1080 from the bottom). When loading ends the field fades, the number slides up one line while the owner's mark (`public/icons/icon-192.png`, D47) rises in over 1 s (power2.inOut), and from 2.2 s both slide 78vw to the left and fade over 0.8 s (power3.in). The loader sits one layer under the gate, so the frost covers the counter and logo as Zero's frost pass covers its canvas text. The gate (`zero-gate.tsx`): the frost canvas is painted opaque and shown at 0.6 opacity, so the loader field and Zero's green hand show through; the hand (`press-start-set.ts`: `loader_hand.glb` as it is, scale 6 corrected for this camera's fov against Zero's 30, 2 units along the pointer ray, eased 0.2 per frame) follows the pointer; the circle hint is Zero's (`zero-ring.ts`: a 2vh handle sweeps the 40vh ring in 2 s, sine in-out, then waits 2 s, its trail the angle swept in the last 2 s); the old name and role are visually hidden. The word, the coins and the drop game that earlier designs had are removed (`loader-coins.tsx`, `loader-word.tsx`, the `loader-game` bodies and the `data-loader-game` switch). The gate that follows is the drawn circle (`src/hud/zero-gate.tsx`, see `docs/features/stages/zero-reference.md`).

- Do not show the clear gate before the world has drawn: the frost layer is DOM and would hide an unbuilt set.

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
- Zero's frost is a shader pass: it grows from the bottom while loading, refracts the scene through `frost_normal`, adds grain and a white burst on completion; here it is a 2D canvas at fixed opacity, and the logo leaves cleanly where Zero's breaks up in the frost. The hand does not drop away when the gate opens, and the demo ring does not restart when the pointer is let go.