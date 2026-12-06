# CI-3e Import Update Report

## Summary
Updated all root imports in the codebase to use workspace packages (`@long18/engine-core`, `@long18/engine-world`, `@long18/engine-audio`) instead of relative paths.

## Changes Made

### Package Configuration
- **packages/engine-audio/package.json**: Changed package name from `@portfolio/engine-audio` to `@long18/engine-audio` for consistency
- **tsconfig.json**: Updated path alias from `@portfolio/engine-audio/*` to `@long18/engine-audio/*`
- **vite.config.ts**: Updated alias from `@portfolio/engine-audio` to `@long18/engine-audio`

### Package Re-export Files (comments only)
- `packages/engine-audio/src/*.ts`: Updated comments from `@portfolio/engine-audio` to `@long18/engine-audio`

### Test Files
- `tests/engine/audio/ducking.test.ts`
- `tests/engine/audio/loader-chime.test.ts`
- `tests/engine/audio/stage-beds.test.ts`
Updated imports from `@portfolio/engine-audio` to `@long18/engine-audio`

### Source Files (src/)
Updated imports from relative paths (`../../engine/core/...`, `../../engine/world/...`, `../../engine/audio/...`, `../engine/stages/...`) to workspace package paths:

#### src/app/
- `actors-demo-cast.ts`, `boot-app.tsx`, `handover-shot.ts`, `handover-step.ts`
- `stage-base-shot.ts`, `stage-for.ts`, `stage-host.tsx`, `world-canvas.tsx`

#### src/hud/
- `hud-ruler.tsx`, `hud-timeline.tsx`, `hud-view.ts`, `zero-frost.ts`, `zero-gate.tsx`

#### src/panels/
- `explore-layer.tsx`, `stage-title.tsx`, `stage-view-model.ts`, `zero-floor-backdrop.tsx`

#### src/plain/about/
- `about-page.tsx`, `shipped-shelf.tsx`, `skill-orbit.tsx`

#### src/store/
- `experience-store.ts`

#### src/engine/stages/
- `baked-camera.ts`, `covers/cut-fires.ts`, `covers/handover-motion.ts`
- `explore/*.ts`, `player/player-camera.ts`, `press-start/press-start-camera.ts`
- `shipped/shipped-camera.ts`, `stack/stack-camera.ts`
- `stage-context.ts`, `stage-view.ts`, `timeline/timeline-camera.ts`

#### src/engine/audio/ (source files)
- `audio-director.ts`, `gate-audio.ts`, `reduced-motion.ts`, `stage-bed.ts`, `zero-sound.ts`

#### src/engine/input/
- `attach-input.ts`

### Dynamic Import Fix
- `src/app/world-canvas.tsx`: Fixed dynamic import from `'../../engine/world/world-layer'` to `'@long18/engine-world/world-layer'`

## Verification Results

### pnpm install
✅ **Passed** - Dependencies installed successfully

### pnpm verify
❌ **Failed** - Due to pre-existing errors in the codebase:
- `packages/engine-world/` - Multiple type errors (missing color properties, type mismatches)
- `content/snapshot/build-snapshot.ts` - Type assignment errors
- These errors existed before the import changes (verified by running verify on original state)

### Module Resolution
✅ **All import paths in src/ now resolve correctly** - No more "Cannot find module" errors for workspace packages

## Notes
- The pre-existing errors in `packages/engine-world` and `content/snapshot/build-snapshot.ts` are unrelated to this task and would need separate fixes
- The import changes are complete and follow the workspace package structure defined in `tsconfig.json` and `vite.config.ts`
- All 60+ files in the specified folders (src/app, src/hud, src/panels, src/plain, src/admin, tests, src/engine/stages, src/store) have been updated