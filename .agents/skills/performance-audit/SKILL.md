---
name: performance-audit
description: Frontend performance, WebGL performance, memory management, bundle optimization, Core Web Vitals
---

# Performance Audit Skill

Performance rules and workflow for Portfolio v4. Used by the `performance-reviewer` agent. Binding: `docs/operations/performance.md` and `docs/operations/fidelity.md`; they win over this file.

## When to Use
- Performance budget verification for new features
- WebGL rendering profiling
- Bundle size analysis and optimization
- Memory leak detection (Three.js resources, event listeners)
- Core Web Vitals measurement
- Quality tier scaling verification

## Workflow
1. Read the task brief and the changes to review.
2. Read `docs/foundation/architecture.md` (the quality manager lives in the core), `docs/operations/performance.md` (targets, automated policy, device pass checklist) and `docs/operations/fidelity.md`.
3. Check decisions D34 and D35 (actors, world), D38 (GSAP), D41 to D49 (stage personalisation).
4. Measure the built production bundle (`pnpm build`, then `dist/`), at both 1440px and 500px.
5. Verify quality tier stepping (low, medium, high).
6. Report in the format in `.claude/agents/performance-reviewer.md`.

## Budgets
`docs/operations/performance.md` has no numeric budgets yet ("Known gaps"). Until it does, use these as working targets and say so in the report.

### Frontend
| Metric | Target | Measurement |
|---|---|---|
| Initial JS bundle | ≤150 KB gzipped | `pnpm build`, gzip size of the entry chunk |
| Three.js chunk | ≤100 KB gzipped | Dynamic import, loaded on demand |
| LCP (plain) | ≤2.5 s | Lighthouse on `dist/` |
| LCP (experience) | ≤4 s (includes WebGL init) | Lighthouse |
| INP | ≤200 ms | Lighthouse / Web Vitals |
| CLS | ≤0.1 | Lighthouse |
| FCP / TBT | ≤1.8 s / ≤200 ms | Lighthouse |

### WebGL (per quality tier)
| Metric | High | Medium | Low |
|---|---|---|---|
| Frame budget | 16.67 ms (60 fps) | 16.67 ms | 33.33 ms (30 fps) |
| GPU memory | ≤512 MB | ≤384 MB | ≤256 MB |
| Draw calls/frame | ≤100 | ≤75 | ≤50 |
| Texture memory | ≤256 MB | ≤192 MB | ≤128 MB |
| Shader complexity | ≤64 arithmetic | ≤48 | ≤32 |

### Quality Tiers
- **Low**: reduced geometry (LOD), no post-processing, basic materials, minimal textures, 30 fps target
- **Medium**: full geometry, selective post-processing (FXAA), PBR materials, KTX2 textures, 60 fps target
- **High**: full geometry + LOD, full post-processing (DoF, frost, bloom, grade), PBR + custom materials, full texture resolution, 60 fps target
- **Switching**: instant, no visual pop, resources loaded and disposed correctly; the core quality manager owns the tier and the renderer reads it from the snapshot

## Audit Process

### 1. Bundle
Run `pnpm build` and read the chunk sizes Vite prints. For a treemap, run a bundle analyzer ad hoc with `npx` (for example `npx vite-bundle-visualizer`); none is installed, and do not add one without owner approval.
```
☐ Initial JS ≤150 KB gzipped; Three.js not in the initial chunk
☐ GSAP only in src/motion/** (dynamic import)
☐ Howler only in the audio engine (src/engine/audio, dynamic import)
☐ Admin lazy-loaded at /admin (React.lazy + Suspense; node scripts/check-admin-split.mjs)
☐ shadcn/ui and icons (simple-icons, runeicons-react) imported by name
☐ No duplicate dependencies in pnpm-lock.yaml
```

### 2. Runtime (DevTools)
1. `pnpm dev`, then DevTools Performance: record a scroll through all stages.
2. Read frame time, long tasks (>50 ms), script evaluation, layout thrashing, GC frequency.
3. With Spector.js or WebGL Inspector (browser extensions): draw calls, shader complexity, texture binds and buffer uploads per frame, GPU memory.

### 3. Core Web Vitals
Lighthouse is not a dependency. Use the DevTools Lighthouse panel, or run it ad hoc with `npx lighthouse <url> --preset=desktop` against `pnpm build` output served locally. Scores ≥90 for Performance, Accessibility, Best Practices and SEO.

### 4. Memory Leaks
1. DevTools Memory: snapshot, cycle stages 0 to 5 and back to 0, snapshot again.
2. No retained growth (target under 1 MB per cycle).
```
EVERY STAGE TEARDOWN:
☐ Geometries, materials, textures (KTX2) and render targets: dispose()
☐ Render targets removed from any pass chain
☐ Event listeners added in enter are removed
☐ Timers and intervals cleared; GSAP timelines killed; AbortControllers aborted
```

### 5. Quality Tiers
Force a tier with `?quality=low` (or the HUD stepper), reload, then check visual quality against the tier, frame budget, GPU memory, draw calls, and no console errors. Switch tier and check it is instant with no pop. Run the device pass checklist in `docs/operations/performance.md` §3 on a mid-range phone.

## Optimization Patterns
- Bundle: dynamic `import('three')`; `React.lazy` for admin routes; named imports; `sideEffects: false` where safe.
- WebGL: instancing for repeated objects (coins, cards, particles); frustum culling on world sets; LOD for distant objects; texture atlases (KTX2, Basis), no individual binds; shader complexity ≤64 arithmetic on mobile; sort by material to cut state changes; post-processing scales with tier.
- Memory: create in `enter`, dispose all in `teardown`; nothing created in `scrub`, `update` or the frame loop.

## Anti-Patterns (Never)
- Three.js, GSAP or Howler in the initial bundle; admin in the public bundle
- Resource creation in the frame loop; forgetting teardown disposal
- Hardcoded quality settings (use the core tier)
- Skipping leak testing or tier verification

## Constraints
- Never implement code: review and report only.
- Always measure the built production bundle, at 1440px and 500px.

## Owner Approval Required
- Changes to quality tier definitions
- Budget changes
- New performance monitoring dependencies
