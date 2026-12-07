---
name: ui-ux-design
description: UI/UX specification, design system compliance, accessibility audit, responsive design
---

# UI/UX Design Skill

Structured workflow for creating UI specifications and auditing implementations. Based on Anthropic frontend-design skill and Portfolio v4 design system.

## When to Use
- Creating design specs for new components/pages
- Auditing implemented UI for compliance
- Accessibility review
- Responsive design verification (1440px, 500px)
- Design system token compliance

## Workflow

### 1. Design Specification (New UI)
```
INPUT: Task brief, user requirements

OUTPUT: docs/orchestration/briefs/<feature>-design.md

SPEC SECTIONS:
1. Visual Reference
   - Port prototype: prototypes/screens/<file>.html
   - Port layer: prototypes/layers/<layer>/

2. Tokens Used (binding: DESIGN.md, tokens.md)
   - Colors: --color-ink, --color-paper, --color-accent, --color-signal, --color-focus
   - Type: --font-display, --font-ui, --font-label, --font-stage-serif, --font-stage-script
   - Motion: --duration-150, --duration-200, --duration-300, --duration-600, --ease-out, --ease-in-out, --ease-expo
   - Spacing: 4px scale (4, 8, 12, 16, 20, 24, 32, 40, 48, 64)
   - Radius: --radius-card (16px), --radius-pill (9999px)
   - Shadow: --shadow-hard, --shadow-hard-pressed
   - Z-index: --z-* only

3. Responsive Behavior
   - ≥768px: <layout description>
   - <768px: <layout description>
   - Breakpoint: 768px ONLY

4. Accessibility
   - Focus order: <element sequence>
   - ARIA roles: <list>
   - Reduced motion: <behavior (durations → 0)>
   - Contrast: WCAG AA on ink + paper tones

5. States (all required)
   - Default
   - Hover/Focus
   - Active
   - Disabled
   - Loading
   - Empty: "Coming soon" / "Sắp có" (disabled if link)

6. Motion (per motion-inventory.md)
   - Entrance: <animation>
   - Exit: <animation>
   - Interaction: <animation>
   - Page transition: View Transitions API (D37)
```

### 2. Compliance Audit (Existing UI)
```
INPUT: Component/page to audit

CHECKLIST:
☐ Tokens only — no raw color/size/duration values
☐ WCAG AA contrast on ink AND paper tones
☐ Touch targets ≥44px
☐ Keyboard accessible — focus always visible
☐ Spacing on 4px scale
☐ Single breakpoint at 768px
☐ Layering via --z-* tokens only
☐ shadcn/ui primitives used (src/components/ui/)
☐ Empty states handled
☐ Reduced motion: all durations → 0

DEVIATION REPORT:
- file:line: <issue> → <fix>
```

### 3. Fidelity Verification (vs Port)
```
COMPARE:
- Port: prototypes/screens/<file>.html
- Implementation: dev server or preview

CHECK:
☐ Visual match at 1440px
☐ Visual match at 500px
☐ Animation timing match
☐ Interaction behavior match
☐ Token values match (colors, type, spacing)

DEVIATIONS:
- <element>: <port behavior> vs <impl behavior> → <reason or fix needed>
```

## Output Formats

### Design Spec
```markdown
## Design Spec: <component/page>

### Visual Reference
Port: prototypes/screens/<file>.html

### Tokens
- Colors: ...
- Type: ...
- Motion: ...
- Spacing: ...
- Z-index: ...

### Responsive
- ≥768px: ...
- <768px: ...

### Accessibility
- Focus order: ...
- ARIA: ...
- Reduced motion: ...

### States
- Default: ...
- Hover/Focus: ...
- Active: ...
- Disabled: ...
- Loading: ...
- Empty: ...
```

### Audit Report
```markdown
## UI Audit: <component/page>

### Compliance
- [ ] Tokens only
- [ ] WCAG AA (ink + paper)
- [ ] Touch targets ≥44px
- [ ] Keyboard accessible
- [ ] Focus visible
- [ ] 4px spacing
- [ ] 768px breakpoint
- [ ] --z-* layering
- [ ] shadcn/ui primitives
- [ ] Empty states

### Deviations
- file:line: issue → fix

### Fidelity vs Port
- Matches: ...
- Deviates: ... → reason/fix
```

## Integration with Portfolio v4
- Design contract: DESIGN.md
- Tokens: docs/design/design-system/tokens.md (CSS @theme in src/styles/tokens.css)
- Rules: docs/design/design-system/rules.md
- Motion: docs/design/motion/motion-inventory.md
- Visual SSOT: Port prototypes/screens/, prototypes/layers/20-hud
- HUD spec: docs/features/hud/README.md
- Enforced by: tests/styles/ts-colour-literals.test.ts, tests/styles/style-literals.test.ts