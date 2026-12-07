---
name: playwright-testing
description: Playwright E2E testing, Vitest unit testing, regression testing, test architecture
---

# Playwright Testing Skill

Testing workflow for Portfolio v4. Binding: Anthropic webapp-testing skill, docs/foundation/testing.md.

## When to Use
- Creating test plans for new features
- Writing Vitest unit/integration tests
- Writing Playwright E2E tests (a11y, navigation, experience smoke)
- Setting up test infrastructure and fixtures
- Regression test creation for bug fixes
- CI test configuration

## Test Architecture (Binding)

### Structure (mirrors src/)
```
tests/
├── architecture/          # Import boundary tests
├── engine/
│   ├── core/              # Node tests: scroll, timeline, gates, quality
│   ├── render/            # Renderer, materials, camera math
│   └── world/             # World sets, actors, framing
├── hud/                   # HUD components, intents
├── panels/                # Content cards, dialogs
├── plain/                 # Plain page components
├── content/               # Schemas, snapshot loaders, queries
├── admin/                 # Refine resources, forms
├── styles/                # Token compliance, color literals
├── e2e/                   # Playwright specs
│   ├── a11y-*.spec.ts     # Axe on prerendered pages
│   ├── experience-smoke.spec.ts  # @webgl local only
│   └── scroll-through.spec.ts    # @webgl local only
└── fixtures/              # Shared test data
```

### Test Gates (Binding: testing.md)
```
| Gate | Command | When |
|---|---|---|
| Docs | node scripts/check-docs.mjs | Every docs change |
| Commits | node scripts/check-commits.mjs | Before push |
| Full verify | pnpm verify | Typecheck, lint, unit, build, docs |
| Accessibility | pnpm test:a11y | After build, Playwright + axe on dist |
| Experience smoke | tests/e2e/experience-smoke.spec.ts | Local only, @webgl (CI skips) |
```

## Workflow

### 1. Test-First (TDD - Binding: CLAUDE.md §2)
```
FOR EVERY CHANGE:
1. Write FAILING test first
2. Run test → CONFIRM FAIL
3. Implement minimal fix
4. Run test → CONFIRM PASS
5. Refactor (green → clean)

BUG FIXES:
1. Write test that REPRODUCES bug (fails without fix)
2. Confirm test fails
3. Apply fix
4. Confirm test passes
5. Run full suite (no regressions)
```

### 2. Vitest Unit Tests (Node + jsdom)
```
CORE TESTS (Node, no DOM):
- tests/engine/core/scroll.test.ts
- tests/engine/core/timeline.test.ts
- tests/engine/core/gates.test.ts
- tests/engine/core/quality.test.ts

COMPONENT TESTS (jsdom, @testing-library/react):
- tests/hud/<component>.test.tsx
- tests/panels/<component>.test.tsx
- tests/plain/<component>.test.tsx

HOOK TESTS:
- tests/lib/use-<hook>.test.ts

ARCHITECTURE TESTS:
- tests/architecture/import-boundaries.test.ts
  - Core imports nothing from three, react, howler, DOM

RUN:
pnpm test:unit
```

### 3. Playwright E2E Tests
```
CONFIG (playwright.config.ts):
- 5 min run cap, 30 sec test cap
- @webgl tag → CI skips via grepInvert (D50)
- Axe runs with script-aborted contexts (javaScriptEnabled: false hangs)
- Local: installed Chrome (channel: 'chrome')
- CI: Chromium with deps

A11Y TESTS (pnpm test:a11y):
- Runs AFTER pnpm build
- Tests prerendered HTML in dist/
- @axe-core/playwright with javaScriptEnabled: false
- Both locales (en, vi)
- All plain pages: /, /about/, /projects/, /projects/<slug>/, /contact/, /versions/, /vi/*

EXPERIENCE SMOKE (local only):
- @webgl tag
- Canvas renders
- Gate hold works
- Ruler jump works
- Contact dialog opens
- Locale switch works
- Scroll through stages

RUN:
pnpm test:a11y          # CI + local
pnpm test:unit          # CI + local
# Experience smoke: manual local only
```

### 4. Test Patterns

#### Core (Pure TS, Node)
```typescript
// tests/engine/core/timeline.test.ts
import { describe, it, expect } from 'vitest'
import { createTimeline } from '@/engine/core/timeline'

describe('Timeline', () => {
  it('should calculate segment progress from scroll position', () => {
    const timeline = createTimeline({ segments: [{ length: 100 }, { length: 200 }] })
    timeline.setScroll(150)
    expect(timeline.activeSegmentIndex).toBe(1)
    expect(timeline.segmentProgress).toBe(0.25)
  })
})
```

#### Component (React, jsdom)
```typescript
// tests/hud/HudRuler.test.tsx
import { render, screen, fireEvent } from '@testing-library/react'
import { HudRuler } from '@/hud/HudRuler'

describe('HudRuler', () => {
  it('should show beat lines for active stage', () => {
    render(<HudRuler stage={1} progress={0.5} />)
    expect(screen.getByTestId('beat-line-1')).toBeInTheDocument()
  })
})
```

#### E2E (Playwright)
```typescript
// tests/e2e/a11y-home.spec.ts
import { test, expect } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'

test('home page has no a11y violations', async ({ page }) => {
  await page.goto('/')
  const results = await new AxeBuilder({ page }).analyze()
  expect(results.violations).toEqual([])
})
```

### 5. Fixtures & Test Data
```
tests/fixtures/
├── content-snapshot.json    # Minimal valid snapshot
├── profile.json             # Profile data
├── projects.json            # Project data
├── story.json               # Story data
└── explore-map.json         # Explore map data

USAGE:
- Import in tests for consistent data
- Real content — not empty mocks
- Failed read = error (never empty success)
```

## Quality Gates
```
MUST PASS:
- pnpm test:unit (Vitest)
- pnpm test:a11y (Playwright + axe, after build)
- pnpm verify (full suite)
- All new code covered
- Regression tests for bug fixes
- Architecture test passes
- check-file-length.mjs (≤200 lines)
```

## Anti-Patterns (Never)
```
❌ Weakening/faking test to pass
❌ Writing tests AFTER implementation
❌ Empty mocks presenting as success
❌ Skipping regression test for bug fix
❌ Testing implementation details
❌ playwright install locally (use installed Chrome)
❌ Pin @playwright/test below 1.65 (hangs on Node 26)
❌ Running tests without pnpm build first (a11y needs dist/)
```

## Integration with Portfolio v4
- Testing.md: gates, rules, layout
- Architecture.md: core testable in Node
- D50: @webgl tests local only (CI skips)
- D31: Ad-blocker safe URLs (test paths don't trigger blockers)
- Two modes: Experience (WebGL) + Plain (no JS) — test both
- Plain pages: prerendered HTML in dist/ tested with axe
- Experience: smoke test local only