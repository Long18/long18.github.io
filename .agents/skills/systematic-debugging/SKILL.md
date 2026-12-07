---
name: systematic-debugging
description: Systematic debugging methodology — reproduce, isolate, hypothesize, verify, prevent
---

# Systematic Debugging Skill

Structured debugging workflow for Portfolio v4. Based on Superpowers systematic debugging methodology.

## When to Use
- Any bug, error, or unexpected behavior
- Flaky tests
- Performance regressions
- Visual/behavioral mismatches vs Port

## Workflow

### 1. Reproduce (Minimal Repro)
```
GOAL: Reliable, minimal reproduction

STEPS:
1. Identify exact conditions: browser, viewport, locale, scroll position, stage
2. Create minimal test case or script
3. Document reproduction steps (numbered)
4. Confirm: "Without fix, this fails; with fix, this passes"

OUTPUT:
- Repro steps: 1. ... 2. ... 3. ...
- Expected: <behavior>
- Actual: <behavior>
- Environment: <browser, OS, viewport>
```

### 2. Isolate (Binary Search)
```
TECHNIQUES:
- Git bisect: find commit that introduced regression
- Comment out halves: narrow to file/function
- Disable features: isolate subsystem (core/render/stages/hud/plain)
- Minimal test: strip to smallest failing case

CHECKLIST:
☐ Core logic bug? → test in Node (tests/engine/core/)
☐ Render bug? → check stage enter/scrub/update/teardown
☐ Stage transition? → check gates, timeline, segment progress
☐ HUD/Interface? → check intents, store snapshot, React state
☐ Plain mode? → check prerendered HTML, no JS
☐ Supabase? → check local migrations, RLS, snapshot generation
```

### 3. Hypothesize (Root Cause)
```
FORMAT:
Hypothesis: <specific cause>
Evidence: <logs, stack traces, test output, DevTools>
Test: <how to verify hypothesis>

RULES:
- One hypothesis at a time
- Falsifiable (can be proven wrong)
- Specific to code location
```

### 4. Verify (Fix + Test)
```
1. Apply minimal fix
2. Run reproduction → confirm fixed
3. Run full test suite → no regressions
4. Add regression test (if not existing)
5. Run pnpm verify
```

### 5. Prevent (Systemic Fix)
```
ASK:
- Can this class of bug be prevented by:
  - TypeScript types?
  - Architecture test?
  - Lint rule?
  - Test pattern?
  - Code pattern?

ACTION:
- Add prevention (test, type, lint, pattern)
- Document in docs/decisions.md if architectural
- Update relevant skill/doc
```

## Debugging Tools by Layer

### Core (Node)
```
- Vitest --reporter=verbose
- console.log / debugger in tests
- pnpm test:unit -- <file>
```

### Render/Three.js (Browser)
```
- DevTools Performance (frame budget)
- Spector.js / WebGL Inspector (draw calls, resources)
- three.js debug: renderer.info, scene.traverse()
- Console: three.js warnings
```

### Stages (Browser)
```
- HUD ruler (shows scroll position, stage, progress)
- Gate indicators (hold, transition)
- Console: stage enter/scrub/update/teardown logs
- DevTools: breakpoint in stage lifecycle
```

### HUD/Interface (Browser)
```
- React DevTools (props, state, hooks)
- Redux/Zustand DevTools (store snapshots)
- Console: intent logs, snapshot diffs
- Network: content snapshot loading
```

### Supabase (Local)
```
- supabase db diff
- supabase test db (pgTAP)
- scripts/build-content-snapshot.mjs output
- Dashboard: Table editor, Logs, Auth
```

## Common Patterns

### Stage Not Advancing
```
CHECK:
1. Core: virtual scroll position, target, easing
2. Core: timeline segment progress, active stage
3. Core: gate open/hold conditions
4. Stage: enter called? scrub called with progress?
5. Stage: teardown not called prematurely?
```

### Visual Mismatch vs Port
```
CHECK:
1. Tokens: tokens.css vs Port tokens.css
2. Scene colors: scene-palette.ts SCENE_COLOURS
3. Stage timing: segment lengths, hold durations
4. Camera: path, FOV, framing
5. Render passes: composer chain, quality tier
```

### Memory Leak / Performance
```
CHECK:
1. Stage teardown: ALL resources disposed?
2. Event listeners removed?
3. Timers/intervals cleared?
4. GSAP timelines killed?
5. AbortControllers aborted?
6. Three.js cache: geometries, materials, textures, renderTargets
```

## Output
Debug report:
```markdown
## Debug Report: <issue>

### Reproduction
Steps: 1. ... 2. ... 3. ...
Expected: ...
Actual: ...
Environment: ...

### Isolation
Method: <git bisect / comment out / minimal test>
Root cause location: <file:function>

### Hypothesis
Hypothesis: ...
Evidence: ...
Test: ...

### Fix
Change: <minimal fix>
Files: <list>

### Verification
- Repro fixed: ✅
- Regression test added: ✅
- Full suite passes: ✅
- pnpm verify: ✅

### Prevention
- <type/test/lint/pattern added>
```

## Integration with Portfolio v4
- Quality tiers affect rendering — test at low/medium/high
- Two modes: Experience (WebGL) + Plain (no JS) — test both
- Stage lifecycle: enter/scrub/update/teardown must be complete
- Architecture test catches import boundary violations
- check-file-length.mjs catches oversized files