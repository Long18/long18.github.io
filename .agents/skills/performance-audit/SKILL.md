---
name: performance-audit
description: Frontend performance, WebGL performance, memory management, bundle optimization, Core Web Vitals
---

# Performance Audit Skill

Performance review workflow for Portfolio v4. Binding: docs/operations/performance.md, docs/operations/fidelity.md, performance-reviewer agent.

## When to Use
- Performance budget verification for new features
- WebGL rendering performance profiling
- Bundle size analysis and optimization
- Memory leak detection (Three.js resources, event listeners)
- Core Web Vitals measurement
- Quality tier scaling verification

## Performance Budgets (Binding)

### Frontend Budgets
| Metric | Budget | Measurement |
|---|---|---|
| **Initial JS bundle** | ≤150 KB gzipped | `pnpm build` + gzip-size |
| **Three.js chunk** | ≤100 KB gzipped | Dynamic import, loaded on demand |
| **LCP (plain)** | ≤2.5s | Lighthouse on `dist/` |
| **LCP (experience)** | ≤4s | Lighthouse (includes WebGL init) |
| **INP** | ≤200ms | Lighthouse / Web Vitals |
| **CLS** | ≤0.1 | Lighthouse |

### WebGL Budgets (per Quality Tier)
| Metric | High | Medium | Low |
|---|---|---|---|
| Frame budget | 16.67ms (60fps) | 16.67ms | 33.33ms (30fps) |
| GPU memory | ≤512MB | ≤384MB | ≤256MB |
| Draw calls/frame | ≤100 | ≤75 | ≤50 |
| Texture memory | ≤256MB | ≤192MB | ≤128MB |
| Shader complexity | ≤64 arithmetic | ≤48 | ≤32 |

### Quality Tier Requirements
```
LOW:
- Reduced geometry (LOD)
- No post-processing
- Basic materials (MeshBasicMaterial)
- 30fps target
- Minimal textures

MEDIUM:
- Full geometry
- Selective post-processing (FXAA)
- PBR materials (MeshStandardMaterial)
- 60fps target
- Compressed textures (KTX2)

HIGH:
- Full geometry + LOD
- Full post-processing (DoF, Frost, Bloom, Grade)
- PBR + custom materials
- 60fps target
- Full texture resolution
- All effects enabled

TIER SWITCHING:
- Instant (no visual pop)
- Resources loaded/disposed correctly
- Core quality manager owns tier state
```

## Audit Process

### 1. Bundle Analysis
```
COMMANDS:
pnpm build
npx vite-bundle-analyzer dist/  # or similar

CHECKLIST:
☐ Initial JS ≤150KB gzipped
☐ Three.js dynamically imported (not in initial chunk)
☐ GSAP only in src/motion/** (dynamic import)
☐ Howler only in src/engine/audio/** (dynamic import)
☐ Admin lazy-loaded at /admin (React.lazy + Suspense)
☐ shadcn/ui tree-shaken (named imports)
☐ Icons: simple-icons, runeicons-react imported by name
☐ No duplicate deps in pnpm-lock.yaml
```

### 2. Runtime Performance (DevTools)
```
PROFILING:
1. Open dev server: pnpm dev
2. DevTools → Performance → Record
3. Interact: scroll through all stages
4. Stop → Analyze

METRICS:
- Frame time (target: 16.67ms / 33.33ms)
- Long tasks (>50ms)
- Script evaluation time
- Layout thrashing
- GC frequency

WEBGL (Spector.js / WebGL Inspector):
- Draw calls per frame
- Shader complexity
- Texture binds per frame
- Buffer uploads per frame
- GPU memory usage
```

### 3. Core Web Vitals (Lighthouse)
```
COMMAND:
npx lighthouse http://localhost:5173 --view --preset=desktop
npx lighthouse http://localhost:5173 --view --preset=mobile

THRESHOLDS:
- LCP: ≤2.5s (plain), ≤4s (experience)
- INP: ≤200ms
- CLS: ≤0.1
- FCP: ≤1.8s
- TBT: ≤200ms
```

### 4. Memory Leak Detection
```
HEAP SNAPSHOTS:
1. DevTools → Memory → Take snapshot
2. Navigate: stage 0 → 1 → 2 → 3 → 4 → 5 → 0
3. Take snapshot
4. Compare: no retained growth

CHECKLIST (every stage teardown):
☐ Geometries disposed
☐ Materials disposed
☐ Textures disposed (KTX2)
☐ Render targets disposed
☐ Event listeners removed
☐ Timers/intervals cleared
☐ GSAP timelines killed
☐ AbortControllers aborted
☐ Three.js cache cleared (dispose on geo/mat/tex)
```

### 5. Quality Tier Verification
```
TEST AT EACH TIER:
1. Set quality tier (localStorage or core API)
2. Reload
3. Verify:
   - Visual quality matches tier spec
   - Frame budget met
   - GPU memory within budget
   - Draw calls within budget
   - No console errors/warnings
4. Switch tier → verify instant, no pop
```

## Output Format
```markdown
## Performance Audit: <feature/change>

### Bundle
| Metric | Value | Budget | Status |
|---|---|---|---|
| Initial JS (gz) | XXX KB | ≤150 KB | ✅/❌ |
| Three.js chunk (gz) | XXX KB | ≤100 KB | ✅/❌ |
| CSS (gz) | XXX KB | — | — |

### Core Web Vitals (Plain)
| Metric | Value | Budget | Status |
|---|---|---|---|
| LCP | X.Xs | ≤2.5s | ✅/❌ |
| INP | XXXms | ≤200ms | ✅/❌ |
| CLS | X.XX | ≤0.1 | ✅/❌ |

### Core Web Vitals (Experience)
| Metric | Value | Budget | Status |
|---|---|---|---|
| LCP | X.Xs | ≤4s | ✅/❌ |
| INP | XXXms | ≤200ms | ✅/❌ |
| CLS | X.XX | ≤0.1 | ✅/❌ |

### WebGL (High Tier)
| Metric | Value | Budget | Status |
|---|---|---|---|
| Frame time (avg) | XXms | 16.67ms | ✅/❌ |
| Frame time (p99) | XXms | 33.33ms | ✅/❌ |
| GPU memory | XXXMB | ≤512MB | ✅/❌ |
| Draw calls/frame | XX | ≤100 | ✅/❌ |
| Texture memory | XXXMB | ≤256MB | ✅/❌ |

### Quality Tiers
- Low: ✅/❌ — <notes>
- Medium: ✅/❌ — <notes>
- High: ✅/❌ — <notes>
- Tier switching: ✅/❌ — <notes>

### Memory
- Heap growth (stage cycle): XXX KB (target: <1MB)
- Leaks detected: <list or none>

### Verdict
- [ ] Pass — within all budgets
- [ ] Conditional — <conditions>
- [ ] Fail — blocking issues
```

## Optimization Patterns

### Bundle
```
- Dynamic import: const Three = await import('three')
- React.lazy for admin routes
- Named imports: import { Button } from '@/components/ui/button'
- Icon imports: import { SiGithub } from 'simple-icons'
- Tree-shake: sideEffects: false in package.json
```

### WebGL
```
- Instanced rendering for repeated objects (coins, cards, particles)
- Frustum culling on world sets
- LOD for distant objects
- Texture atlases (KTX2, Basis) — no individual binds
- Shader complexity ≤64 arithmetic (mobile)
- Sort by material/pipeline to reduce state changes
- Post-processing scales with quality tier
```

### Memory
```
- enter(): create all resources
- teardown(): dispose ALL resources
- NO resource creation in scrub/update/frame loop
- AbortController for async work
- timeline.kill() for GSAP
- removeEventListener for all listeners
```

## Quality Gates
```
MUST PASS:
- Bundle budgets met
- Core Web Vitals met (both modes)
- WebGL budgets met (all tiers)
- Memory: no leaks on stage cycle
- Tier switching instant, no pop
- Lighthouse scores ≥90 (Performance, Accessibility, Best Practices, SEO)
```

## Anti-Patterns (Never)
```
❌ Three.js in initial bundle
❌ GSAP/Howler in initial bundle
❌ Admin in public bundle
❌ Resource creation in frame loop
❌ Forgetting teardown disposal
❌ Hardcoded quality settings (use core tier)
❌ No memory leak testing
❌ Skipping tier verification
```

## Integration with Portfolio v4
- D34-D35: Actors, world affect GPU memory
- D38: GSAP only in src/motion/
- D41-D49: Stages personalization affects render complexity
- Quality manager in core owns tier state
- Renderer reads tier from core snapshot
- operations/performance.md, fidelity.md for detailed budgets