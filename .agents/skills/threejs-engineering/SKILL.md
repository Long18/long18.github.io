---
name: threejs-engineering
description: Three.js architecture, rendering optimization, scene management, geometry/material lifecycle, performance
---

# Three.js Engineering Skill

Rules and workflow for Three.js work in Portfolio v4. Used by the `threejs-engineer` agent. `CLAUDE.md` and `docs/foundation/architecture.md` win over this file.

## When to Use
- The persistent world: camera rig and paths, sets, actors, props, effects, the Zero port, the loader game (`packages/engine-world/src`)
- Stage segments: length plus `enter`, `scrub`, `update`, `teardown` (`src/engine/stages`)
- WebGL performance and resource lifecycle (geometries, materials, textures, render targets)

## Engine Layout
| Folder | Alias | Holds |
|---|---|---|
| `src/engine/core` | (relative imports) | Pure core: virtual scroll, timeline, gates, quality, loading state, snapshot |
| `packages/engine-world/src` | `@long18/engine-world` | Everything that imports `three`: camera, sets, actors, props, effects, the Zero port |
| `src/engine/audio` | (relative imports) | Sound table and playback |
| `src/engine/stages` | `@long18/stages` | Stage segments and their DOM views; no `three` import |
| `src/engine/input`, `src/engine/frame-loop.ts` | none | Wheel, touch, pointer, keys to intents; the frame loop |

- Aliases are declared in `vite.config.ts`, `vitest.config.ts` and `tsconfig.json`; app code imports the aliases. Core and audio have no alias (D59).
- World code lives only in `packages/engine-world/src`. `tests/architecture.test.ts` fails on a `three` import anywhere else and on any file in a second world tree under src/engine; it also keeps `src/engine/core` importing nothing outside itself and `gsap` only under `src/motion`.
- There is no render, camera or assets folder under `src/engine`.

## Architecture Constraints (Binding)
- **Core** is pure TypeScript: no `three`, React, Howler or DOM. It owns virtual scroll, timeline, gates, quality and loading state.
- **World and stages read core state and draw.** They never decide the active stage, a gate, or progress.
- **Stages** are one folder each under `src/engine/stages`, self-contained, and reach their end state from `enter` plus a full `scrub`.
- **Nothing is created in the frame loop.** Allocate in `enter`, release in `teardown`.
- **GSAP** is imported only under `src/motion` (D38); stages and world code call its helpers (see `.agents/skills/gsap-animation/SKILL.md`).
- **Colours**: a colour `three` or a canvas needs is a `--scene-*` token mirrored in `SCENE_COLOURS` (`src/styles/scene-palette.ts`, D48). No colour literal in code.

## Key Decisions
Read `docs/decisions.md` for D33 to D38 and D41 to D51 before changing world or stage code. In short:
- D35: one persistent world, perspective camera per stage path
- D36: full-screen 3D world; DOM is a title corner plus beat lines only
- D37: View Transitions API for page changes
- D38: GSAP for segment tweens, only under `src/motion`
- D41, D43, D47: Zero University port for stages 1 to 4, personalised with lineage (`--lineage-*`) and scene (`--scene-*`) tokens
- D49: Explore card floor reels on arrival
- D51: Zero's type composition for stage lines (Playfair Display + Imperial Script)

## Workflow
1. Read the task brief and any design from `software-architect`.
2. Read `docs/foundation/architecture.md`, `docs/features/engine/README.md`, `docs/features/stages/README.md`, `docs/features/world/README.md`, and `docs/features/camera/README.md` or `docs/features/rendering/README.md` when the task touches them.
3. Check visual fidelity against `docs/operations/fidelity.md` (the Port prototypes live in the Port repository, not here).
4. Write tests first (Vitest under `tests/engine/`), then implement.
5. Run the named checks, then report.

## Stage Lifecycle
```
ENTER (once, on activation):
- Create all geometries, materials, textures, render targets
- Set up listeners, timers, motion-helper timelines
- Start asset loads with an AbortController

SCRUB (progress 0-1) and UPDATE (delta time):
- Drive animation from progress; read core state only
- No resource creation

TEARDOWN (on exit):
- dispose() geometries, materials, textures (including KTX2), render targets
- Remove listeners; clear timers and intervals
- Kill timelines; abort async work; drop references
```

Disposal checklist for every stage:
- [ ] Geometries, materials, textures (including KTX2), render targets disposed
- [ ] Event listeners removed; timers and intervals cleared
- [ ] Async work aborted (AbortController); GSAP timelines killed
- [ ] No leak on teardown then re-enter (heap stable)

## Resources
- Textures are KTX2 (Basis Universal); compressed geometry is Draco. Decoders live in `public/vendor/basis` and `public/vendor/draco`; the KTX2 loader is `packages/engine-world/src/zero/zero-ktx2.ts`.
- Load per stage in the background; never load synchronously in `enter`.

## Rendering and Quality
- No post-processing composer exists yet. If one is built, its passes scale with the quality tier.
- The core quality manager owns the tier; the world reads it from the snapshot. Tier switching is instant, with no visual pop, and loads and disposes resources correctly.
- Camera framing is tested at 1440px and 500px (`tests/engine/world/explore-framing.test.ts`, `tests/engine/world/framing-helpers.ts`).

## Performance Budgets
See `.agents/skills/performance-audit/SKILL.md` for frame time, GPU memory, draw call and texture budgets per tier.

## Quality Gates
- `pnpm typecheck`, `pnpm lint` (zero warnings, `no-restricted-imports` for core), `pnpm test:unit`, `pnpm build`
- `tests/architecture.test.ts` passes
- `node scripts/check-file-length.mjs` (no file over 200 lines)
- Framing tests at 1440px and 500px
- `pnpm verify` when the task is complete

## Anti-Patterns (Never)
- Creating resources in `scrub`, `update` or the frame loop
- Forgetting teardown disposal
- Importing `three` in core or in `src/engine/stages`
- A stage deciding the active stage, a gate or progress
- Hardcoded colours (use `--scene-*` via `SCENE_COLOURS`)
- Direct DOM access in core

## Ownership
- Do not modify the core (`src/engine/core`): that is `software-architect`'s design call.
- Do not modify `src/hud`, `src/panels`, `src/plain`, `src/admin`: that is `frontend-engineer`.
- Do not modify Supabase: that is `backend-engineer`.
- Write tests first; never weaken or fake a test; stop and ask the owner when the specification is ambiguous.

## Owner Approval Required
- New Three.js-related packages
- Changes to the rendering pipeline architecture
- Shader changes that affect visual fidelity
- Asset pipeline changes (KTX2, Draco, loading groups)
