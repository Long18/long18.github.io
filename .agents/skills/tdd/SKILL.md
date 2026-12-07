---
name: tdd
description: Test-Driven Development workflow — write failing tests first, then implement
---

# TDD Skill

Test-Driven Development workflow for Portfolio v4. Binding: CLAUDE.md workflow §2 "Write or update tests first, then implement".

## When to Use
- Every new feature implementation
- Every bug fix (regression test first)
- Every refactoring
- Before any code change

## Workflow

### 1. Red — Write Failing Test
```
PRINCIPLES:
- Test describes desired behavior, not implementation
- One assertion per test (prefer multiple tests)
- Test names: "should <behavior> when <condition>"
- Use real content/data — not empty mocks
- Failed read = error, never empty success

CORE TESTS (Node, no DOM):
- tests/engine/core/scroll.test.ts
- tests/engine/core/timeline.test.ts
- tests/engine/core/gates.test.ts
- tests/engine/core/quality.test.ts

COMPONENT TESTS (jsdom):
- tests/hud/<component>.test.tsx
- tests/panels/<component>.test.tsx
- tests/plain/<component>.test.tsx

HOOK TESTS:
- tests/lib/use-<hook>.test.ts

INTEGRATION TESTS:
- tests/integration/<feature>.test.ts
```

### 2. Green — Minimal Implementation
```
- Write ONLY code to make test pass
- No speculative code (YAGNI)
- No premature abstraction
- TypeScript strict mode
```

### 3. Refactor — Clean Code
```
- Extract duplication (DRY)
- Improve names
- Reduce complexity
- Keep tests passing
```

### 4. Regression Test Protocol (Bug Fixes)
```
1. Write test that REPRODUCES the bug (fails without fix)
2. Confirm test fails
3. Apply fix
4. Confirm test passes
5. Run full test suite (no regressions)
```

## Test Patterns

### Core (Pure TS, Node)
```typescript
// tests/engine/core/scroll.test.ts
import { describe, it, expect } from 'vitest'
import { createVirtualScroll } from '@/engine/core/scroll'

describe('VirtualScroll', () => {
  it('should ease toward target position', () => {
    const scroll = createVirtualScroll({ length: 1000 })
    scroll.setTarget(500)
    scroll.tick(16) // ~1 frame
    expect(scroll.position).toBeLessThan(500)
    expect(scroll.position).toBeGreaterThan(0)
  })
})
```

### Component (React, jsdom)
```typescript
// tests/hud/HudDock.test.tsx
import { render, screen, fireEvent } from '@testing-library/react'
import { HudDock } from '@/hud/HudDock'

describe('HudDock', () => {
  it('should open menu on click', () => {
    render(<HudDock />)
    fireEvent.click(screen.getByRole('button', { name: /menu/i }))
    expect(screen.getByRole('menu')).toBeInTheDocument()
  })
})
```

### Architecture Test (Binding)
```typescript
// tests/architecture/import-boundaries.test.ts
import { describe, it, expect } from 'vitest'
import { readFileSync } from 'fs'
import { globSync } from 'glob'

describe('Architecture: import boundaries', () => {
  it('core must not import three, react, dom, howler', () => {
    const files = globSync('src/engine/core/**/*.ts')
    for (const file of files) {
      const content = readFileSync(file, 'utf-8')
      expect(content).not.toMatch(/from ['"]three['"]/)
      expect(content).not.toMatch(/from ['"]react['"]/)
      expect(content).not.toMatch(/from ['"]howler['"]/)
      expect(content).not.toMatch(/document\./)
      expect(content).not.toMatch(/window\./)
    }
  })
})
```

## Quality Gates
```
MUST PASS:
- pnpm test:unit (Vitest)
- pnpm typecheck (strict TS)
- pnpm lint (zero warnings)
- Architecture test passes
- check-file-length.mjs (≤200 lines)
```

## Anti-Patterns (Never)
```
❌ Weakening test to make it pass
❌ Faking test (always passes)
❌ Testing implementation details
❌ Empty mocks presenting as success
❌ Skipping regression test for bug fix
❌ Writing tests after implementation
```

## Integration with Portfolio v4
- Test structure mirrors src/ under tests/
- Core tests run in Node (no DOM)
- Architecture tests enforce import boundaries
- CLAUDE.md §Workflow: "A bug fix's test is seen to fail without the fix"
- CLAUDE.md §Workflow: "Never weaken, skip or fake a test to make the gate pass"