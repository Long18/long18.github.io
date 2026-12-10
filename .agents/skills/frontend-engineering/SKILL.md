---
name: frontend-engineering
description: React, TypeScript, Tailwind CSS, Refine, shadcn/ui implementation workflow
---

# Frontend Engineering Skill

Rules and workflow for frontend work in Portfolio v4. Used by the `frontend-engineer` agent. `CLAUDE.md` and `docs/foundation/architecture.md` win over this file.

## When to Use
- React components in `src/hud`, `src/panels`, `src/plain`, `src/admin`
- shadcn/ui-based components (`src/components/ui`)
- Refine admin resources, forms, lists and dashboards under `src/admin`
- Hooks, utilities and i18n (`src/lib`, `src/i18n`)
- Frontend bug fixes

## Workflow

### 1. Read Context (Required First)
- Task brief, and the design spec from `ui-ux-designer` if the task is UI
- `docs/foundation/architecture.md` for layer boundaries
- `DESIGN.md` (incl. Impeccable craft bar) and `docs/design/design-system/tokens.md`
- For visual UI: [impeccable.style](https://impeccable.style/) — polish/critique before hand-off; never invent a second visual language
- Existing patterns in `src/hud`, `src/panels`, `src/plain`
- Decisions in `docs/decisions.md`: D31 (ad-blocker-safe URLs), D37 (View Transitions), D48 (tokens)

### 2. Test-First Implementation
```
FOR EACH COMPONENT/HOOK:
1. Write a failing Vitest test under tests/, mirroring the src/ path
   - Component: render + interaction
   - Hook: act() + result assertions
2. Run it and confirm it fails
3. Implement the minimal code to pass
4. Run it and confirm it passes
5. Refactor, then repeat
```

### 3. Code Patterns (Binding)
```
FILE STRUCTURE:
- One public export per file (PascalCase component, camelCase hook)
- Files/folders: kebab-case; hooks: use-*.ts
- Split files over 200 lines

TYPESCRIPT:
- Strict mode, proper typing, no any

STYLING (Tailwind 4, tokens via @theme):
- Tokens only: --color-*, --font-*, --duration-*, --ease-*, --z-*, --radius-*
- No raw values: no hex, rgb, px, ms, cubic-bezier
- cn() from src/lib/utils.ts for class merging
- Extend shadcn/ui primitives from src/components/ui/

CONTENT:
- All user-facing text from src/content/ (zod schemas + snapshot)
- English and Vietnamese: src/i18n/en.json, src/i18n/vi.json
- Empty state: "Coming soon" / "Sắp có" (disabled if it is a link)

ARCHITECTURE:
- The interface reads the store snapshot (Zustand) and sends intents
- Never imports three, calls the renderer, or imports engine internals
- Plain mode: prerendered static HTML that works without WebGL
- Admin: lazy-loaded at /admin, not in the public bundle
```

### 4. Quality Gates (Must Pass)
```
1. pnpm typecheck                      # strict TS
2. pnpm lint                           # --max-warnings 0
3. pnpm test:unit                      # Vitest
4. pnpm build                          # Vite build
5. node scripts/check-file-length.mjs  # ≤200 lines
6. node scripts/check-docs.mjs         # if docs changed
```

### 5. Responsive and Accessibility Verification
- Viewports: 1440px (desktop) and 500px (mobile); one breakpoint at 768px
- WCAG AA contrast on both ink and paper tones
- Touch targets ≥44px; keyboard navigable; focus visible
- Reduced motion: durations go to 0
- `pnpm test:a11y` passes after `pnpm build`

## Ownership
- Do not modify the core (`src/engine/core`): that is `software-architect` or `threejs-engineer`.
- Do not modify world or stage code (`packages/engine-world/src`, `src/engine/stages`): that is `threejs-engineer`.
- Do not modify Supabase migrations or RLS: that is `backend-engineer`.
- Write tests first; never weaken or fake a test (`CLAUDE.md` "Workflow for every task", step 2); stop and ask when the specification is ambiguous (step 4).

## Owner Approval Required
- New packages or changes to `package.json` dependencies (step 5)
- Changes to `vite.config.ts` or other build config
- Admin authentication or authorization changes

## Stack
- React 19, TypeScript, Tailwind 4, Vite
- State: Zustand store (intents in, snapshot out)
- Admin: Refine + `@refinedev/supabase`, Radix UI
- Icons: `runeicons-react` (UI), `simple-icons` (brands)
- Motion: GSAP only in `src/motion` (D38)
