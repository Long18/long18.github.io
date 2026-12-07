# Motion Inventory
Status: In progress (D38/D43/D51: tokens, handover, card floor, View Transitions, stage titles, Zero rig documented; scroll-driven vars D43/D47 partial)

Every animation in the portfolio v4 codebase, documented by trigger, duration, easing, token reference, and component. This is a design reference — not an implementation guide.

---

## 1. Global Motion Tokens (CSS)

Defined in `src/styles/tokens.css`, mirrored in `src/motion/durations.ts`.

| Token | Value | Used By |
|-------|-------|---------|
| `--duration-fast` | 150ms | Cursor chip show/hide, button transitions |
| `--duration-base` | 200ms | Dock recolour, card hover, deck transitions |
| `--duration-slow` | 300ms | Sheet open/close, floor cell transitions |
| `--duration-theme` | 600ms | HUD recolour on scene change |
| `--duration-hold` | 1500ms | Press-and-hold gate |
| `--duration-arrive` | 900ms | Figure arrival, deck flip, floor open/close, fold panels |
| `--duration-floor-intro` | 3200ms | Card floor entry wave (CSS + TS) |
| `--duration-chip-scramble` | 500ms | Cursor chip text scramble |
| `--duration-page-out` | 240ms | View Transition: old page leaves |
| `--duration-fly` | 720ms | View Transition: cover flies to hero, floor card flies open |
| `--duration-curtain` | 1100ms | Stage curtain lift (not directly used) |
| `--duration-orbit` | 48s | About skill orbit inner ring |
| `--duration-orbit-outer` | 72s | About skill orbit outer ring |
| `--duration-pulse` | 2.8s | Hold gate pulse rings, quest log newest node, orbit pulse |
| `--duration-drift` | 18s | Dark plain pages glow drift |

### Easing Tokens

| Token | Curve | Used By |
|-------|-------|---------|
| `--ease-out` | `cubic-bezier(0.22, 1, 0.36, 1)` | General out, cursor chip, gate pulse |
| `--ease-in-out` | `cubic-bezier(0.65, 0, 0.35, 1)` | Cover flight, deck step |
| `--ease-in` | `cubic-bezier(0.55, 0, 1, 0.45)` | Rare |
| `--ease-expo` | `cubic-bezier(0.16, 1, 0.3, 1)` | Beats, reveals, floor stand, flip, fly |
| `--ease-power2-in-out` | `cubic-bezier(0.45, 0, 0.55, 1)` | Loader swap |
| `--ease-power3-in` | `cubic-bezier(0.55, 0, 0.67, 0)` | Loader exit |
| `--ease-osmo` | `cubic-bezier(0.625, 0.05, 0, 1)` | Dock menu (Zero's) |
| `--ease-back-out` | `cubic-bezier(0.3, 1.8, 0.6, 1)` | Burger cross |

All motion tokens zero out under `prefers-reduced-motion: reduce`.

---

## 2. Stage Handover Motion (Experience Core)

**File:** `src/engine/stages/covers/handover-motion.ts`  
**Trigger:** Scroll progress crossing stage boundaries (stages 1–4 to 5+)

| Variable | Trigger | Duration / Behaviour | Easing |
|----------|---------|---------------------|--------|
| `--cover-veil` | Stage leaving (hold or near end of run) | 0→1 over `RISE_S = 1.1s` wall-clock | `smooth(x) = x²(3-2x)` |
| `--recul` | Scene recedes as next rises | 1→0.92 (`RECUL_MIN`) | `smooth(depth)` |
| `--drift` | Camera convergence | `smooth(recede) - smooth(rise)` | `smooth` |

**Parameters:**
- `RISE_S = 1.1s` — wall-clock rise time (scroll-independent)
- `NEAR_END = 0.08` — share of run stage where recede starts
- `RECUL_MIN = 0.92` — minimum scene scale
- `VEIL_GAIN = 1.6` — veil amplification during rise

**Reduced motion:** All vars held at rest (`MOTION_REST`).

---

## 3. Cover Handover (View Transition)

**File:** `src/engine/core/covers/handover.ts`  
**Trigger:** Stage change requiring cover swap

| Kind | Duration | Swap Point | Reduced Motion |
|------|----------|------------|----------------|
| `cut` | 0s (instant) | — | Forced |
| `dissolve` | 1.2s (`HANDOVER_S`) | `swapAt` from spec | 0s |
| `slide` | 1.2s | `swapAt` from spec | 0s |
| `zoom` | 1.2s | `swapAt` from spec | 0s |

**Phases:**
1. Wait for outgoing frame capture (`CAPTURE_WAIT_S = 0.25s`)
2. Ease over `HANDOVER_S`
3. Swap at `spec.swapAt`
4. Complete at `t = 1`

---

## 4. Card Floor (Works & Explorer)

**Files:** `src/components/cards/card-floor.tsx`, `src/components/cards/floor-open.tsx`, `src/styles/card-floor.css`, `src/styles/card-floor-open.css`

| Animation | Trigger | Duration | Easing | Token |
|-----------|---------|----------|--------|-------|
| Entry wave (stand & fall) | Floor mount / re-reveal | `--duration-arrive` (900ms) + per-card delay | `--ease-expo` | `--duration-arrive`, `--ease-expo` |
| Card hover lift | Pointer over card | `--duration-slow` (300ms) | `--ease-out` | `--duration-slow`, `--ease-out` |
| Card fly to center (open) | Click card | `--duration-fly` (720ms) | `--ease-expo` | `--duration-fly`, `--ease-expo` |
| Card flip (front↔back) | Click flip button / tap | `--duration-arrive` (900ms) | `--ease-out` | `--duration-arrive`, `--ease-out` |
| Dock fade-in | Card lands open | `--duration-slow` (300ms) | `--ease-out` | `--duration-slow`, `--ease-out` |
| Backdrop fade | Dialog open/close | `--duration-fly` (720ms) | `--ease-out` | `--duration-fly`, `--ease-out` |
| Reel (Explorer) | Stage 5 arrival | CSS `reelEase` (cubic ease-out) | `1 - (1-t)³` | — |

**Per-card entry delay:** `120 + ((850 - depth) / CELL_H) * 55 + noise * 260` ms  
**Fold panels:** Staggered 0.5× and 0.9× `--duration-arrive` delay

**Reduced motion:** All transitions disabled, cards shown flat, dialog instant.

---

## 5. Works Deck (Plain Mode)

**Files:** `src/plain/works/works-deck.tsx`, `src/plain/works/works-deck-state.ts`, `src/styles/works-deck.css`

| Animation | Trigger | Duration | Easing | Token |
|-----------|---------|----------|--------|-------|
| Card step (next/prev) | Button, arrow key, swipe >60px | `--duration-arrive` (900ms) | `--ease-out` | `--duration-arrive`, `--ease-out` |
| Card flip | Button, Enter, tap (swipe <60px) | `--duration-arrive` (900ms) | `--ease-out` | `--duration-arrive`, `--ease-out` |
| Peek cards (depth 1–3) | Static offset by index | — | — | — |

**Depth transforms (static):**
- Depth 1: `translateY(-14px) scale(0.95) rotate(-3deg)`
- Depth 2: `translateY(-26px) scale(0.9) rotate(3deg)`
- Depth 3: `translateY(-36px) scale(0.85) rotate(-2deg)`
- Hidden: `opacity: 0; translateY(-40px) scale(0.8)`

**Reduced motion:** All transitions disabled.

---

## 6. Explore Map & Marker Card

**Files:** `src/engine/stages/explore/explore-map.tsx`, `src/engine/stages/explore/explore-marker-card.tsx`, `src/styles/explore-map.css`, `src/components/ink/cursor-chip.tsx`

| Animation | Trigger | Duration | Easing | Token |
|-----------|---------|----------|--------|-------|
| Pan/zoom input | Pointer drag / wheel | Continuous | `gsap.quickTo` (0.35s) | `ease('expo')` |
| Marker card position | Pin picked | Per-frame (follows pin) | — | — |
| Cursor chip show/hide | Hover over named element | `--duration-fast` / `--duration-base` | `--ease-out` | `--duration-fast`, `--duration-base`, `--ease-out` |
| Cursor chip text scramble | Title changes | `--duration-chip-scramble` (500ms) | `none` (GSAP ScrambleText) | `--duration-chip-scramble` |
| Card open transition | Click "Open" | View Transition `--duration-fly` | `--ease-in-out` | `--duration-fly`, `--ease-in-out` |

**Reduced motion:** Chip jumps, no pointer follow lag, View Transition skipped.

---

## 7. Page Transitions (View Transitions API)

**Files:** `src/app/page-transition.ts`, `src/app/page-swap.ts`, `src/app/handover-shot.ts`, `src/styles/page-transitions.css`

| Animation | Trigger | Duration | Easing | Token |
|-----------|---------|----------|--------|-------|
| Old page out | Navigation | `--duration-page-out` (240ms) | `ease` | `--duration-page-out` |
| New page in (curtain) | Navigation | `--duration-fly` (720ms) + 120ms delay | `--ease-expo` | `--duration-fly`, `--ease-expo` |
| Cover flight | Project → project, list → project | `--duration-fly` (720ms) | `--ease-in-out` | `--duration-fly`, `--ease-in-out` |
| Game frame flight | Project hero ↔ game canvas | `--duration-fly` (720ms) | `--ease-in-out` | `--duration-fly`, `--ease-in-out` |
| Camera dolly + crane | Stage handover (D43) | Per-frame | `smooth` | — |

**Reduced motion:** All View Transitions disabled, instant navigation.

---

## 8. Project Page Motion (Plain Mode)

**Files:** `src/plain/project/use-arrival.ts`, `src/plain/project/use-drift.ts`, `src/plain/project/use-next-flight.ts`, `src/styles/project-page/motion.css`

| Animation | Trigger | Duration | Easing | Token |
|-----------|---------|----------|--------|-------|
| Figure arrival (fade + translate) | Scroll into view (IntersectionObserver) | `--duration-arrive` (900ms) | `--ease-out` | `--duration-arrive`, `--ease-out` |
| Picture reveal (mask) | Figure arrives | 1s (hardcoded) | `ease('expo')` | — |
| Gallery drift (parallax) | Scroll | Continuous (per-frame) | — | — |
| Next project flight | Click "Next" link | View Transition `--duration-fly` | `--ease-in-out` | `--duration-fly`, `--ease-in-out` |

**Arrival stagger:** `(index % 3) * 80ms` delay  
**Drift:** `translate3d(0, driftOffset(distance, speed), 0)` — speed from `data-speed` attribute

**Reduced motion:** All `data-arrive` shown instantly, `data-speed` transform disabled.

---

## 9. Works Reveal (Plain Mode)

**File:** `src/plain/works/use-works-reveal.ts`

| Animation | Trigger | Duration | Easing | Token |
|-----------|---------|----------|--------|-------|
| Card/show picture reveal (mask) | Scroll into view (IntersectionObserver) | 1s (hardcoded) | `ease('expo')` | — |

**Root margin:** `-8%` from bottom  
**Trigger:** Layout key change (filter/sort)

**Reduced motion:** Disabled.

---

## 10. Stage Title & Panels

**Files:** `src/panels/stage-title.tsx`, `src/motion/split-text.ts`, `src/motion/scramble.ts`, `src/motion/reveal-image.ts`

| Animation | Trigger | Duration | Easing | Token |
|-----------|---------|----------|--------|-------|
| Kicker scramble | Stage enter / text change | 0.7s (hardcoded) | `none` (GSAP ScrambleText) | — |
| Title line reveal | Stage enter / text change | 0.9s + 0.1s delay | `ease('expo')` | — |
| Counter reveal | Stage enter / text change | 0.8s + 0.3s delay | `ease('expo')` | — |

**From:** `revealLines` (stagger 0.12s), `scrambleTo` (speed 0.6), `revealImage` (from: left/right/top/bottom)

**Reduced motion:** Instant text, no scramble.

---

## 11. Loading Progress

**File:** `src/engine/core/loading/progress-tween.ts`

| Animation | Trigger | Duration | Easing | Token |
|-----------|---------|----------|--------|-------|
| Counter ease to target | Load progress update | Time constant 0.22s | Exponential `1 - exp(-dt/τ)` | — |

**Config:** `DEFAULT_PROGRESS_TWEEN.timeConstantSec = 0.22`  
**Snaps to integer** when within 0.5 of target.

---

## 12. Hold Gate (Zero Stage)

**Files:** `src/engine/core/gates/hold.ts`, `src/styles/zero-hold.css`

| Animation | Trigger | Duration | Easing | Token |
|-----------|---------|----------|--------|-------|
| Progress ring fill | Press & hold | Configurable (default 1.5s = `--duration-hold`) | Linear (stroke-dashoffset) | `--duration-hold` |
| Pulse rings (2x) | Gate shown | `--duration-pulse` (2.8s) each, 1.4s offset | `--ease-out` | `--duration-pulse`, `--ease-out` |
| Cancel drain | Release before complete | `CANCEL_S = 0.25s` | Linear | — |
| Resume window | Re-press within 500ms | `RESUME_MS = 500ms` | — | — |

**Reduced motion:** Instant complete on press, no pulses, no cancel drain.

---

## 13. About Page Animations

### Skill Orbit
**Files:** `src/plain/about/skill-orbit.tsx`, `src/styles/skill-orbit.css`

| Animation | Trigger | Duration | Easing | Token |
|-----------|---------|----------|--------|-------|
| Inner ring rotation | Continuous | `--duration-orbit` (48s) | `linear` | `--duration-orbit` |
| Outer ring rotation | Continuous | `--duration-orbit-outer` (72s) | `linear` (reverse) | `--duration-orbit-outer` |
| Coin counter-rotation | Continuous | Same as ring | `linear` (reverse) | — |
| Pulse rings | Continuous | `--duration-pulse` (2.8s) | `--ease-out` | `--duration-pulse`, `--ease-out` |
| Hover pause | Pointer over orbit | Instant | — | — |
| Coin scale on hover | Pointer over coin | `--duration-base` (200ms) | `--ease-out` | `--duration-base`, `--ease-out` |
| Name fade on hover | Pointer over coin | `--duration-base` (200ms) | `--ease-out` | `--duration-base`, `--ease-out` |

**Reduced motion:** All animations disabled.

### Quest Log
**Files:** `src/plain/about/quest-log.tsx`, `src/styles/quest-log.css`

| Animation | Trigger | Duration | Easing | Token |
|-----------|---------|----------|--------|-------|
| Timeline line fill (yellow) | Scroll through list | Scroll-driven (view timeline) | `linear` | — |
| Newest node pulse | Page load | `--duration-pulse` (2.8s) infinite | `--ease-out` | `--duration-pulse`, `--ease-out` |
| Card hover lift | Pointer over card | `--duration-base` (200ms) | `--ease-out` | `--duration-base`, `--ease-out` |

**Line fill range:** Entry 40% → Exit 60% of list scroll

**Reduced motion:** Line fill instant, pulse disabled.

### Shipped Shelf
**Files:** `src/plain/about/shipped-shelf.tsx`, `src/styles/shipped-shelf.css`

| Animation | Trigger | Duration | Easing | Token |
|-----------|---------|----------|--------|-------|
| Card arrival (staggered) | Scroll into view | `--duration-arrive` (900ms) | `--ease-out` | `--duration-arrive`, `--ease-out` |

**Stagger:** Per-card delay via CSS custom property

---

## 14. Stage Visual Variables (CSS-driven)

These are written by the engine each frame via `applyVars` — not traditional animations but continuous visual updates driven by scroll progress `t`.

| Stage | Variables | Behaviour |
|-------|-----------|-----------|
| Press Start | `--name-in`, `--crew-in` | Always 1 (gate screen) |
| Timeline | `--road`, `--active`, `--year`, `--spawn-N` | `t` drives road draw, sign index, year, spawn marks |
| Stack | `--carry-i`, `--drop-i`, `--gave-i`, `--collected` | Per-coin windows: carry 0.25, drop 0.1, gave at drop≥1 |
| Player | `--walk`, `--card`, `--bar` | Beat windows at fixed t ranges |
| Shipped | `--walk-i`, `--card-i`, `--shipped` | Cards land at `(i+1)/(count+1)`, walk in 0.2 before |

**Easing:** All use `beatWindow(t, a, b)` = linear clamp, or `smooth(t) = t²(3-2t)` for handover.

---

## 15. UI Component Transitions (Radix-based)

**Files:** `src/components/ui/*.tsx`, `src/styles/ink.css`

| Component | Animation | Trigger | Duration | Easing |
|-----------|-----------|---------|----------|--------|
| Dialog | Overlay fade + content scale | Open/close | `--duration-base` / `--duration-slow` | `--ease-out` / `--ease-in` |
| Sheet | Slide from side | Open/close | `--duration-base` / `--duration-slow` | `--ease-in-out` |
| Tabs | Indicator slide | Tab change | `--duration-fast` | `--ease-out` |
| Button | Background/color | Hover/active/focus | `--duration-fast` | `--ease-out` |
| Table row | Background | Hover/select | `--duration-fast` | `--ease-out` |

All use CSS transitions with token values.

---

## 16. Cursor Chip

**Files:** `src/components/ink/cursor-chip.tsx`, `src/styles/cursor-chip.css`, `src/motion/follow-pointer.ts`

| Animation | Trigger | Duration | Easing | Token |
|-----------|---------|----------|--------|-------|
| Pointer follow | Pointer move | 0.35s (`gsap.quickTo`) | `ease('expo')` | — |
| Show/hide | Over named element | `--duration-fast` / `--duration-base` | `--ease-out` | `--duration-fast`, `--duration-base`, `--ease-out` |
| Text scramble | Title changes | `--duration-chip-scramble` (500ms) | `none` | `--duration-chip-scramble` |

**Reduced motion:** Jumps to position, instant show/hide, no scramble.

---

## 17. Stage Curtain

**Files:** `src/styles/stage-curtain.css`

| Animation | Trigger | Duration | Easing | Token |
|-----------|---------|----------|--------|-------|
| Title fade-in | `--cover-veil` > 0.5 | CSS `clamp` on opacity | — | — |

**Reduced motion:** `display: none`

---

## 18. Zero Rig (3D Character)

**File:** `packages/engine-world/src/zero/zero-rig.ts`

| Animation | Trigger | Duration | Easing | Token |
|-----------|---------|----------|--------|--------|
| Scrubbed animation | Scroll progress `p` | Frame-exact (scrubbed) | — | — |
| Finger idle wiggle | Scroll stationary | Continuous | `sin(2π * freq * t)` per joint | — |

**Finger params:** Amplitude 7e-4 rad × (1, 0.6, 0.35) by joint, 0.5 Hz + 5%/finger

---

## Summary Table

| Category | Count | Reduced Motion Handling |
|----------|-------|------------------------|
| Global tokens | 18 durations + 10 eases | All zero |
| Stage handover | 3 CSS vars | Rest values |
| Cover handover | 4 kinds | Forced `cut` |
| Card floor | 7 animations | All disabled |
| Works deck | 3 animations | All disabled |
| Explore map | 5 animations | Instant/jump |
| Page transitions | 4 animations | Disabled |
| Project page | 4 animations | Disabled |
| Works reveal | 1 animation | Disabled |
| Stage title | 3 animations | Instant |
| Loading | 1 tween | N/A |
| Hold gate | 4 animations | Instant complete |
| About page | 10 animations | Disabled |
| Stage visual vars | 4 stages | N/A (scroll-driven) |
| UI components | 5 components | CSS respects media query |
| Cursor chip | 3 animations | Jump/instant |
| Stage curtain | 1 opacity | Hidden |
| Zero rig | 2 animations | N/A |

---

## Token Cross-Reference

| Code Token | CSS Token | Value |
|------------|-----------|-------|
| `DURATIONS.fly` | `--duration-fly` | 720ms |
| `DURATIONS.floorIntro` | `--duration-floor-intro` | 3200ms |
| `DURATIONS.chipScramble` | `--duration-chip-scramble` | 500ms |
| `ease('out')` | `--ease-out` | `cubic-bezier(0.22, 1, 0.36, 1)` |
| `ease('inOut')` | `--ease-in-out` | `cubic-bezier(0.65, 0, 0.35, 1)` |
| `ease('expo')` | `--ease-expo` | `cubic-bezier(0.16, 1, 0.3, 1)` |
| `RISE_S` | — | 1.1s |
| `NEAR_END` | — | 0.08 |
| `RECUL_MIN` | — | 0.92 |
| `VEIL_GAIN` | — | 1.6 |
| `HANDOVER_S` | — | 1.2s |
| `CAPTURE_WAIT_S` | — | 0.25s |
| `CANCEL_S` | — | 0.25s |
| `RESUME_MS` | — | 500ms |
| `DEFAULT_PROGRESS_TWEEN.timeConstantSec` | — | 0.22s |

---

*Generated from codebase audit. This document is reviewed by owner — list format, not implementation.*

## Known gaps

- Scroll-driven stage visual variables (road, year, spawn, coin windows) not fully documented for stages 3-5
- Reduced-motion test coverage missing for View Transitions and Zero rig
- GSAP dependency version locked; migration to native `linear()` easing not evaluated
- Token cross-reference table may drift from `src/motion/durations.ts` and `src/styles/tokens.css`