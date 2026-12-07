---
name: frontend-engineering
description: React, TypeScript, Tailwind CSS, Refine, shadcn/ui implementation workflow
---

# Frontend Engineering Skill

Structured workflow for implementing frontend features in Portfolio v4. Combines Superpowers TDD + implementation planning with Anthropic frontend-design principles.

## When to Use
- Implementing React components in `src/hud/`, `src/panels/`, `src/plain/`, `src/admin/`
- Building shadcn/ui-based components
- Implementing Refine admin resources
- Creating hooks, utilities, i18n

## Workflow

### 1. Read Context (Required First)
```
☐ Task brief from orchestrator
☐ Design spec from ui-ux-designer (if UI)
☐ Architecture constraints: docs/foundation/architecture.md
☐ Design contract: DESIGN.md, docs/design/design-system/tokens.md
☐ Existing patterns in src/hud/, src/panels/, src/plain/
☐ Decisions: D31 (ad-blocker URLs), D37 (View Transitions), D48 (tokens)
```

### 2. Test-First Implementation (TDD)
```
FOR EACH COMPONENT/HOOK:
1. Write failing test (Vitest)
   - Unit: tests/<mirror-path>.test.ts
   - Component: render + interaction + snapshot
   - Hook: act() + result assertions
2. Run test → confirm FAIL
3. Implement minimal code to pass
4. Run test → confirm PASS
5. Refactor (green → clean)
6. Repeat
```

### 3. Code Patterns (Binding)
```
FILE STRUCTURE:
- One public export per file (PascalCase component, camelCase hook)
- Files/folders: kebab-case
- Hooks: use-*.ts
- Split >200 lines

STYLING:
- Tokens only: --color-*, --font-*, --duration-*, --ease-*, --z-*, --radius-*
- No raw values: no hex, rgb, px, ms, cubic-bezier
- cn() from src/lib/utils.ts for class merging
- shadcn/ui primitives from src/components/ui/

CONTENT:
- All user-facing text from src/content/ (zod schemas + snapshot)
- i18n keys in src/i18n/en.json, vi.json
- Empty state: "Coming soon" / "Sắp có" (disabled if link)

ARCHITECTURE:
- Interface layer reads store (Zustand), sends intents
- NEVER imports three or calls renderer
- NEVER imports engine internals
- Plain mode: prerendered static HTML
- Admin: lazy-loaded at /admin, not in public bundle
```

### 4. Quality Gates (Must Pass)
```
COMMANDS (run in order):
1. pnpm typecheck        # Strict TS, no any
2. pnpm lint             # Zero warnings (--max-warnings 0)
3. pnpm test:unit        # Vitest passes
4. pnpm build            # Vite build succeeds
5. node scripts/check-file-length.mjs  # ≤200 lines
6. node scripts/check-docs.mjs         # If docs changed
```

### 5. Responsive & Accessibility Verification
```
VIEWPORTS:
- 1440px (desktop)
- 500px (mobile)
- 768px breakpoint only

ACCESSIBILITY:
- WCAG AA contrast (both ink/paper tones)
- Touch targets ≥44px
- Keyboard navigable, focus visible
- Reduced motion: durations → 0
- pnpm test:a11y passes (after build)
```

## Output
Metrics report (per CLAUDE.md worker contract):
```
STATUS: pass|fail
TASK: <name>
FILES: <paths changed, one per line>
COMMANDS: <commands run>
METRICS:
- typecheck: pass|fail (<ms>)
- lint: pass|fail
- unit: pass|fail (N tests)
- verify: pass|fail|skipped (why)
NOTES: ≤5 bullets, facts only
ASK: <one question or none>
```

## Integration with Portfolio v4
- Stack: React 19, TypeScript, Tailwind 4, Vite
- State: Zustand store (intents in / snapshot out)
- Admin: Refine + @refinedev/supabase, Radix UI
- Icons: runeicons-react (UI), simple-icons (brands)
- Motion: GSAP only in src/motion/ (D38)