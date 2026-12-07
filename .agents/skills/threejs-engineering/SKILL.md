---
name: threejs-engineering
description: Three.js architecture, rendering optimization, scene management, geometry/material lifecycle, performance
---

# Three.js Engineering Skill

Specialized workflow for Three.js implementation in Portfolio v4. Based on Three.js best practices and Portfolio v4 architecture decisions.

## When to Use
- Implementing `src/engine/render/**` (renderer, composer, passes, materials, shaders)
- Implementing `src/engine/world/**` (persistent world, sets, actors, camera rig)
- Implementing `src/engine/stages/**` (stage enter/scrub/update/teardown)
- Implementing `src/engine/camera/**` (rig, paths)
- Implementing `src/engine/assets/**` (loader, manifest, loading groups)
- WebGL performance optimization
- Resource lifecycle management

## Architecture Constraints (Binding)

### Layer Boundaries (architecture.md)
```
RENDER LAYER (src/engine/render/**):
- Reads core state (read-only)
- Imports three
- NEVER imports React or interface code

STAGES (src/engine/stages/**):
- One folder per stage
- Self-contained: length + enter/scrub/update/teardown
- teardown MUST release: geometries, materials, textures, renderTargets, listeners, timers, async

WORLD (src/engine/world/**):
- Persistent Three.js world
- Perspective camera per stage path
- Actors in world/actors/
- three imports ONLY under engine/world/** and engine/render/**

CORE (src/engine/core/**):
- PURE TypeScript — no three, React, Howler, DOM
- Owns virtual scroll, timeline, gates, quality, loading state
```

### Key Decisions
- D35: Persistent world with per-stage camera paths
- D36: Full-screen 3D world, DOM = title corner + beat lines only
- D37: View Transitions API for page changes
- D38: GSAP for segment tweens (imported only under src/motion/**)
- D41-D43: Zero University port for stages 1-4, personalize later
- D47: Lineage tokens (--lineage-*), scene tokens (--scene-*)
- D48: Scene colors via SCENE_COLOURS in src/styles/scene-palette.ts
- D49: Explore card floor reel on arrival
- D51: Zero's type composition (Playfair Display + Imperial Script)

## Workflow

### 1. Stage Implementation Pattern
```
FOR EACH STAGE (src/engine/stages/<stage>/):

1. CREATE FILES:
   - index.ts: exports Stage class with length, enter, scrub, update, teardown
   - <stage>-scene.ts: Three.js scene setup (if complex)
   - <stage>-materials.ts: Material definitions
   - <stage>-objects.ts: Geometry/object creation
   - shaders/*.vert.glsl, *.frag.glsl: Co-located with material

2. ENTER (called once on stage activation):
   - Create ALL geometries, materials, textures, renderTargets
   - Set up event listeners, timers, GSAP timelines
   - Load assets via asset loader (loading groups)
   - Initialize stage-specific state

3. SCRUB (called every frame with progress 0-1):
   - Update animations based on progress
   - NO resource creation
   - Read-only core state access

4. UPDATE (called every frame, delta time):
   - Physics, particle systems, continuous animations
   - Camera rig updates
   - NO resource creation

5. TEARDOWN (called on stage exit):
   - Dispose geometries: geometry.dispose()
   - Dispose materials: material.dispose()
   - Dispose textures: texture.dispose()
   - Dispose renderTargets: renderTarget.dispose()
   - Remove event listeners
   - Clear timers/intervals
   - Kill GSAP timelines: timeline.kill()
   - Abort async: controller.abort()
   - Clear ALL references
```

### 2. Resource Management
```
LOADING GROUPS (D41, D49):
- Critical: fonts, stage 0 assets, HUD assets
- Per-stage: loaded on stage enter
- Heavy late: models, KTX2 atlases, audio (loaded in background)

KTX2/DRACO:
- All textures: KTX2 with Basis Universal
- All geometries: Draco compression
- Loaders in engine/assets/loader.ts
- Decoders in public/vendor/

DISPOSAL CHECKLIST (every teardown):
☐ Geometries disposed
☐ Materials disposed
☐ Textures disposed (including KTX2)
☐ Render targets disposed
☐ Event listeners removed
☐ Timers/intervals cleared
☐ Async work aborted (AbortController)
☐ GSAP timelines killed
☐ No memory leaks on re-enter
```

### 3. Rendering Pipeline
```
COMPOSER CHAIN (quality tiers):
Low:   RenderPass → OutputPass
Medium: RenderPass → FXAA → OutputPass
High:  RenderPass → DoF → Frost → Bloom → Grade → OutputPass

QUALITY TIER SWITCHING:
- Instant (no visual pop)
- Resources loaded/disposed correctly
- Core quality manager owns tier state
- Renderer reads tier from core snapshot
```

### 4. Camera System
```
RIG (engine/camera/rig.ts):
- PerspectiveCamera per stage path
- Smooth transitions between paths
- Pointer rig (mouse/touch parallax) with fade
- Framing: subject in frame at 1440px and 500px

PATHS (engine/camera/paths/):
- One path per stage
- Parametric: position, target, FOV as function of progress
- Tested: tests/engine/camera/*-framing.test.ts at 1440px, 500px
```

## Quality Gates
```
MUST PASS:
- pnpm typecheck
- pnpm lint (includes no-restricted-imports for core)
- pnpm test:unit
- pnpm build
- Architecture test: core imports nothing outside itself
- check-file-length.mjs (≤200 lines)
- Framing tests at 1440px and 500px
- Memory leak test: stage enter → teardown → re-enter (heap stable)
```

## Performance Budgets (per performance-reviewer skill)
| Metric | High | Medium | Low |
|---|---|---|---|
| Frame time | 16.67ms | 16.67ms | 33.33ms |
| GPU memory | ≤512MB | ≤384MB | ≤256MB |
| Draw calls | ≤100 | ≤75 | ≤50 |
| Texture memory | ≤256MB | ≤192MB | ≤128MB |

## Anti-Patterns (Never)
```
❌ Creating resources in scrub/update/frame loop
❌ Forgetting teardown disposal
❌ Importing three in core/
❌ Stage deciding active stage/gate/progress
❌ Hardcoded colors (use --scene-* tokens via SCENE_COLOURS)
❌ Direct DOM access in engine/
❌ Synchronous asset loading in enter (use loading groups)
```

## Integration with Portfolio v4
- Asset pipeline: KTX2, Draco, loading groups (D41, D49)
- Scene colors: tokens.css --scene-* → scene-palette.ts SCENE_COLOURS
- Stage lines: Zero's type (Playfair Display + Imperial Script, D51)
- Motion: GSAP only in src/motion/ (D38)
- Quality tiers: core owns, renderer reads
- Two modes: Experience (WebGL) + Plain (accessible)