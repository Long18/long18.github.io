---
name: ui-ux-design
description: UI/UX specification, design system compliance, accessibility audit, responsive design
---

# UI/UX Design Skill

Rules and workflow for UI specifications and audits in Portfolio v4. Used by the `ui-ux-designer` agent. Craft bar: [Impeccable](https://impeccable.style/). `DESIGN.md` and `docs/design/design-system/tokens.md` are binding and win over Impeccable when they disagree.

## When to Use
- Design specs for new components or pages
- Design reviews of implemented UI
- Accessibility review
- Responsive verification (1440px and 500px)
- Design system token compliance
- Any visual polish or anti-slop pass before hand-off

## Read First
- `DESIGN.md` (design contract, including the Impeccable craft bar)
- [impeccable.style](https://impeccable.style/) — hierarchy, clarity, craft; strip AI-default tells
- `docs/design/design-system/tokens.md` (CSS `@theme` in `src/styles/tokens.css`) and `docs/design/design-system/rules.md`
- `docs/design/motion/motion-inventory.md`
- `docs/features/hud/README.md` for HUD specifications
- `docs/operations/fidelity.md` and `docs/operations/port-parity-gap.md`: the visual reference is the Port repository's prototypes (screens and the HUD layer), which are not in this repository

## Design Rules (Binding)
- Tokens only: no raw colour, size or duration values
- WCAG AA contrast on both scene tones (ink and paper)
- Touch targets ≥44px
- Keyboard accessible; focus always visible
- Spacing on the 4px scale
- One breakpoint: 768px
- Layering via `--z-*` tokens only
- Start from shadcn/ui primitives (`src/components/ui`)
- Empty content reads "Coming soon" / "Sắp có", disabled where it is a link
- Reduced motion: all durations go to 0
- Impeccable craft: one job per section, one dominant eye path, no decorative AI slop (generic purple/beige gradients, italic-serif filler, nested cards, chip soup, vague marketing copy). Prefer `/impeccable critique` or `/impeccable polish` when those commands are available in the session.

## Workflow

### 1. Design Specification (New UI)
Write the spec in your reply, in the design spec format in `.claude/agents/ui-ux-designer.md`. It covers:
1. Visual reference: the Port prototype screen or layer it follows
2. Tokens used:
   - Colours: `--color-ink`, `--color-paper`, `--color-accent`, `--color-signal`, `--color-focus`
   - Type: `--font-display`, `--font-ui`, `--font-label`, `--font-stage-serif`, `--font-stage-script`
   - Motion: `--duration-150`, `--duration-200`, `--duration-300`, `--duration-600`, `--ease-out`, `--ease-in-out`, `--ease-expo`
   - Spacing: 4px scale (4, 8, 12, 16, 20, 24, 32, 40, 48, 64)
   - Radius: `--radius-card` (16px), `--radius-pill` (9999px); shadow: `--shadow-hard`, `--shadow-hard-pressed`
   - Z-index: `--z-*` only
3. Responsive behaviour at ≥768px and <768px
4. Accessibility: focus order, ARIA roles, reduced motion, contrast on ink and paper
5. States (all required): default, hover/focus, active, disabled, loading, empty
6. Motion (per `docs/design/motion/motion-inventory.md`): entrance, exit, interaction; page changes use the View Transitions API (D37)

### 2. Compliance Audit (Existing UI)
```
☐ Tokens only — no raw colour/size/duration values
☐ WCAG AA contrast on ink AND paper tones
☐ Touch targets ≥44px
☐ Keyboard accessible — focus always visible
☐ Spacing on 4px scale
☐ Single breakpoint at 768px
☐ Layering via --z-* tokens only
☐ shadcn/ui primitives used (src/components/ui/)
☐ Empty states handled
☐ Reduced motion: all durations → 0
☐ Impeccable — hierarchy clear, no AI-slop tells, craft matches DESIGN.md mood
```
Report each deviation as `file:line: issue → fix`, in the audit report format in `.claude/agents/ui-ux-designer.md`.

### 3. Fidelity Verification (vs Port)
Compare the implementation (dev server or preview) with the Port prototype:
```
☐ Visual match at 1440px and at 500px
☐ Animation timing and interaction behaviour match
☐ Token values match (colours, type, spacing)
```
Record each deviation as `<element>: <port behaviour> vs <impl behaviour> → <reason or fix>`.

## Constraints
- Never implement React components: specify and audit only.
- Always check both 1440px and 500px viewports and reduced-motion behaviour.
- Escalate to the owner any design decision the design system does not cover.

## Owner Approval Required
- Design token changes (`src/styles/tokens.css`)
- New component patterns not in shadcn/ui
- Changes to the motion inventory

## Enforced By
- `tests/styles/ts-colour-literals.test.ts`, `tests/styles/style-literals.test.ts` and the other tests in `tests/styles`
