---
name: gsap-animation
description: GSAP timeline orchestration, scroll-based animation, motion performance, lifecycle management
---

# GSAP Animation Skill

GSAP workflow for Portfolio v4. Binding: D38 — GSAP 3.15 (free license includes SplitText, ScrambleText, CustomEase), imported ONLY under `src/motion/**`.

## When to Use
- Segment tweens (not scroll — scroll is custom virtual scroll in core)
- Stage entrance/exit animations
- HUD transitions (ruler, dock, gate, hint)
- Text reveals (revealLines, scrambleTo)
- Image reveals (revealImage)
- FLIP animations (flipTransform)
- Scroll-driven animations (useReveal hook)

## Architecture Constraints (Binding)

### Import Boundary (D38, architecture.md)
```
GSAP IMPORTED ONLY UNDER: src/motion/**
- NEVER in src/engine/core/**
- NEVER in src/engine/render/**
- NEVER in src/engine/stages/** (stages use core scrub progress)
- NEVER in src/hud/**, src/panels/**, src/plain/** directly
  → Use motion helpers from src/motion/
```

### Motion Helpers (src/motion/)
```
EXPORTS (all return cleanup + jump to end under reduced motion):
- revealLines(element, options): stagger line reveal
- scrambleTo(element, text, options): scramble text transition
- revealImage(element, options): image crossfade/reveal
- flipTransform(from, to, options): FLIP animation
- useReveal(options): React hook for scroll-driven reveal

EASE CURVES (src/motion/ease.ts):
- --ease-out: matches CSS token
- --ease-in-out: matches CSS token
- --ease-expo: matches CSS token
- Tested equal to tokens.css values

DURATIONS (src/motion/durations.ts):
- --duration-150, --duration-200, --duration-300, --duration-600
- Tested equal to tokens.css values
- 0 under reduced motion
```

### Reduced Motion (Binding)
```
ALL DURATIONS → 0 when prefers-reduced-motion
- GSAP timelines: timeline.progress(1) instantly
- CSS: @media (prefers-reduced-motion: reduce) { * { animation-duration: 0.01ms !important; transition-duration: 0.01ms !important; } }
- Motion helpers: return cleanup that jumps to end state
- Test: verify all animations complete instantly
```

## Workflow

### 1. Segment Tween Pattern (Stage Animations)
```
STAGES USE CORE SCRUB PROGRESS (0-1), NOT GSAP TIMELINES FOR SCRUB

GSAP USED FOR:
- Discrete tweens triggered at specific progress points
- Entrance/exit animations (enter/teardown)
- HUD transitions
- One-shot effects (particle bursts, text scrambles)

PATTERN:
enter() {
  // Create GSAP timeline for entrance
  this.entranceTimeline = gsap.timeline()
    .to(this.object.position, { y: 0, duration: 1.5, ease: 'expo.out' })
    .to(this.object.material, { opacity: 1, duration: 1 }, '-=1')
}

scrub(progress) {
  // NO GSAP — use progress directly for scrubbable animations
  this.object.rotation.y = progress * Math.PI * 2
}

teardown() {
  this.entranceTimeline?.kill()
  this.entranceTimeline = null
}
```

### 2. HUD Transitions
```
RULER (hud/ruler):
- Beat lines: revealLines on stage enter
- Progress indicator: flipTransform on stage change
- Counter: scrambleTo on number change

DOCK (hud/dock):
- Menu open/close: revealLines + flipTransform
- Language switch: scrambleTo
- Sound toggle: flipTransform

GATE (hud/gate):
- Circle draw: custom GSAP (drawSVG-like)
- Hold hint: revealLines pulse
- Success: particle burst + scrambleTo

HINT (hud/hint):
- Keyboard shortcuts: revealLines stagger
- Reduced motion: instant
```

### 3. Text Animations (Zero's Type, D51)
```
STAGE LINES (Zero's composition):
- Small words above-left
- One large key word (wrapped in *stars* in content)
- Small words below-right
- Key word: script swash capital + serif (Playfair Display + Imperial Script)
- Animation: revealLines per tier (tier 1 → tier 2 → tier 3)

CONTENT INTEGRATION:
- Stage copy from src/content/ (stage.<stage>.<key>)
- Stars in content mark key word
- revealLines called per tier with stagger
- Fallback: "Coming soon" / "Sắp có" if no content
```

### 4. Image/Asset Reveals
```
PROJECT COVERS (D37, D39, D54):
- revealImage for cover → hero flight
- FLIP for card → hero transition
- View Transitions API for page changes (D37)
- GSAP for within-page transitions only

CARD FLOOR (Explore, D40, D49):
- Entry reel: GSAP timeline (fast → slow → stop)
- Card flip: flipTransform on pick
- Card → hero: revealImage + FLIP
- Multi-panel fold: custom GSAP sequence
```

### 5. Lifecycle Management
```
ENTER:
- Create timelines
- Set up ScrollTrigger if scroll-driven (useReveal hook)
- Register with motion registry for cleanup

SCRUB/UPDATE:
- NO timeline creation
- Read core progress for scrubbable values
- Update GSAP tween progress if driven by core

TEARDOWN:
- Kill ALL timelines: timeline.kill()
- Kill ScrollTriggers: ScrollTrigger.getAll().forEach(t => t.kill())
- Clear ALL references
- Verify no memory leaks (heap snapshot)
```

## Quality Gates
```
MUST PASS:
- pnpm typecheck
- pnpm lint
- pnpm test:unit
- pnpm build
- Reduced motion: all durations → 0, animations jump to end
- Motion inventory: docs/design/motion/motion-inventory.md updated
- Token compliance: durations/eases match tokens.css (tested)
- No GSAP imports outside src/motion/**
```

## Motion Inventory (docs/design/motion/motion-inventory.md)
```
REQUIRED ENTRIES PER ANIMATED SURFACE:
- Component: <path>
- Trigger: <enter/scrub/click/hover/scroll>
- GSAP: <timeline/tween/hook>
- Duration token: --duration-XXX
- Ease token: --ease-XXX
- Reduced motion behavior: <instant/jump to end>
- Viewports tested: 1440px, 500px
```

## Anti-Patterns (Never)
```
❌ GSAP in core/, render/, stages/ directly
❌ Creating timelines in scrub/update loop
❌ Forgetting to kill timelines in teardown
❌ Hardcoded durations/eases (use tokens)
❌ Not handling reduced motion
❌ Animating layout-triggering properties (width, height, top, left)
  → Use transform, opacity only
❌ ScrollTrigger without cleanup
❌ GSAP for scroll progress (core owns virtual scroll)
```

## Integration with Portfolio v4
- D38: GSAP 3.15 free license (SplitText, ScrambleText, CustomEase)
- D37: View Transitions API for page changes (not GSAP)
- D38: Ease curves in src/motion/ease.ts = --ease-* tokens
- D38: Durations in src/motion/durations.ts = --duration-* tokens
- D51: Zero's type animation (revealLines per tier)
- D49: Explore card floor reel (GSAP timeline)
- Motion inventory: docs/design/motion/motion-inventory.md