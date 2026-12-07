---
name: playwright-testing
description: Playwright E2E testing, Vitest unit testing, regression testing, test architecture
---

# Playwright Testing Skill

Testing rules and workflow for Portfolio v4. Used by the `qa-engineer` agent. Binding: `docs/foundation/testing.md` and `CLAUDE.md`; based on Anthropic's webapp-testing skill.

## When to Use
- Test plans for new features
- Vitest unit and integration tests
- Playwright E2E tests (a11y, navigation, experience smoke)
- Test infrastructure, setup files and fixtures
- Regression tests for bug fixes
- CI test configuration

## Test Rules (Binding)
1. Never weaken or fake a test to make a gate pass.
2. A regression test is seen to fail before the fix.
3. Test against real content, not empty or mocked success.
4. A failed read is an error; never present empty as success.
5. `tests/architecture.test.ts`: the core imports nothing outside itself.
6. Every control that ships does something; an unfinished one is disabled and reads "Coming soon" / "Sắp có".

## Test Layout
`tests/` mirrors `src/`. Current top-level folders: `tests/admin`, `tests/analytics`, `tests/app`, `tests/archive`, `tests/components`, `tests/content`, `tests/engine` (`core`, `world`, `stages`, `audio`), `tests/hud`, `tests/motion`, `tests/panels`, `tests/plain`, `tests/scripts`, `tests/styles` (token and literal checks), `tests/e2e` (Playwright).
- Vitest setup files: `tests/setup-audio.ts`, `tests/setup-analytics.ts`, `tests/setup-jest-dom.ts` (wired in `vitest.config.ts`).
- E2E specs: `tests/e2e/a11y.spec.ts`, `tests/e2e/navigation.spec.ts`, `tests/e2e/experience-smoke.spec.ts` and `tests/e2e/scroll-through.spec.ts` (both `@webgl`, local only).
- There is no shared fixtures folder; content fixtures live beside the code (for example `src/content/snapshot/fixture.ts`).

## Test Gates (Binding: testing.md)
| Gate | Command | When |
|---|---|---|
| Docs | `node scripts/check-docs.mjs` | Every docs change |
| Commits | `node scripts/check-commits.mjs` | Before push |
| Full verify | `pnpm verify` | Typecheck, lint, unit, build, docs and the other checks |
| Accessibility | `pnpm test:a11y` | After `pnpm build`; Playwright + axe on `dist` |
| Experience smoke | `tests/e2e/experience-smoke.spec.ts` | Local only, `@webgl` (CI skips) |

## Workflow

### 1. Test First
```
FOR EVERY CHANGE:
1. Write a failing test
2. Run it and confirm it fails
3. Implement the minimal fix
4. Run it and confirm it passes
5. Refactor

BUG FIXES:
1. Write a test that reproduces the bug
2. Confirm it fails without the fix
3. Apply the fix; confirm it passes
4. Run the full suite (no regressions)
```

### 2. Vitest (Node + jsdom)
- Core tests run in Node with no DOM: virtual scroll position and easing, timeline segment progress, gates, quality tier stepping, loading state (`tests/engine/core`).
- Component tests use `@testing-library/react` with jsdom (`tests/hud`, `tests/panels`, `tests/plain`).
- Architecture test: `tests/architecture.test.ts`.
- Run: `pnpm test:unit`.

### 3. Playwright E2E
```
CONFIG (playwright.config.ts):
- 5 min run cap, 30 s test cap
- @webgl tag: CI skips it via grepInvert (D50)
- Axe runs with script-aborted contexts (javaScriptEnabled: false hangs)
- Local: installed Chrome (channel: 'chrome'); CI: Chromium with deps

A11Y (pnpm test:a11y):
- Runs after pnpm build, on the prerendered HTML in dist/
- Both locales (en, vi)
- All plain pages: /, /about/, /projects/, /projects/<slug>/, /contact/, /versions/, /vi/*

EXPERIENCE SMOKE (local only, @webgl):
- Canvas renders; gate hold works; ruler jump works
- Contact dialog opens; locale switch works; scroll through stages
```

### 4. Patterns
```typescript
// Core: pure TS, Node, no DOM
import { describe, it, expect } from 'vitest';
describe('<unit>', () => {
  it('<behaviour in words>', () => {
    expect(actual).toBe(expected);
  });
});

// E2E a11y
import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
test('<page> has no a11y violations', async ({ page }) => {
  await page.goto('/');
  const results = await new AxeBuilder({ page }).analyze();
  expect(results.violations).toEqual([]);
});
```
Copy the imports and setup of a neighbouring test in the same folder rather than these sketches.

## Quality Gates
- `pnpm test:unit`, `pnpm test:a11y` (after `pnpm build`), `pnpm verify`
- All new code covered; regression tests exist for bug fixes
- `tests/architecture.test.ts` passes
- `node scripts/check-file-length.mjs` (≤200 lines)

## Anti-Patterns (Never)
- Weakening or faking a test to pass
- Writing tests after the implementation
- Empty mocks presented as success
- Skipping the regression test for a bug fix
- Testing implementation details
- Running `playwright install` locally (use the installed Chrome)
- Pinning `@playwright/test` below 1.65 (hangs on Node 26)
- Running a11y tests without `pnpm build` first (they need `dist`)

## Ownership
- Write tests and test infrastructure only; do not implement production code.
- Do not modify `src/` except for a test-only export.
- Stop and ask the owner when the specification is ambiguous.

## Owner Approval Required
- Playwright browser installation
- New test dependencies
- Changes to `playwright.config.ts` timeouts or caps
- CI test configuration changes

## References
- `docs/foundation/testing.md`: gates, rules, layout
- `docs/foundation/architecture.md`: the core is testable in Node
- D50: `@webgl` tests run locally only
- D31: ad-blocker-safe URLs (test paths must not trigger blockers)
- Two modes, both tested: experience (WebGL, smoke test locally) and plain (prerendered HTML in `dist`, axe)
