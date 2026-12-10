---
name: accessibility-review
description: WCAG AA compliance audit, keyboard navigation, focus management, screen reader testing
---

# Accessibility Review Skill

Accessibility audit workflow for Portfolio v4. Binding: DESIGN.md (incl. Impeccable craft bar), testing.md, D50.

## When to Use
- Pre-deployment accessibility audit
- New component/page implementation review
- Design spec accessibility verification
- Regression testing for a11y regressions
- Plain mode verification (no-JS accessibility)

## Standards (Binding)

### WCAG AA (Minimum)
```
PERCEIVABLE:
- 1.4.3 Contrast (Minimum): 4.5:1 text, 3:1 large text/UI
- 1.4.11 Non-text Contrast: 3:1 UI components, graphics
- 1.4.4 Resize Text: 200% zoom without loss of function

OPERABLE:
- 2.1.1 Keyboard: All functionality keyboard accessible
- 2.1.2 No Keyboard Trap: Focus never trapped
- 2.4.3 Focus Order: Logical tab sequence
- 2.4.7 Focus Visible: Focus indicator always visible

UNDERSTANDABLE:
- 3.1.2 Language of Parts: lang attribute on content changes
- 3.2.3 Consistent Navigation: Consistent across pages

ROBUST:
- 4.1.2 Name, Role, Value: ARIA for custom components
```

### Portfolio v4 Specific (DESIGN.md)
```
CONTRAST:
- WCAG AA on BOTH scene tones (ink AND paper)
- --color-ink on --color-paper: ≥4.5:1
- --color-paper on --color-ink: ≥4.5:1
- --color-accent on --color-ink: ≥3:1 (UI)
- Tested in tokens.md

TOUCH TARGETS:
- Minimum 44×44px (--control-size token)
- Applies to all interactive elements

KEYBOARD:
- All interactive elements reachable
- Focus order matches visual order
- Focus indicator: --color-focus (visible on both tones)
- No keyboard traps

REDUCED MOTION:
- All durations → 0 (prefers-reduced-motion)
- Animations jump to end state
- Tested: motion helpers return cleanup

PLAIN MODE:
- Prerendered HTML works WITHOUT JavaScript
- All content accessible in page source
- Semantic HTML structure
- No JS-dependent interactions
```

## Audit Process

### 1. Automated Audit (Playwright + axe)
```
COMMAND: pnpm test:a11y (runs after pnpm build)

SCOPE:
- All plain pages (en + vi):
  - /, /about/, /projects/, /projects/<slug>/, /contact/, /versions/
  - /vi/ equivalents
- Prerendered HTML in dist/ (no JS)

TOOL: @axe-core/playwright, script-aborted contexts (not javaScriptEnabled: false, which hangs);
WCAG 2.1 AA and best-practice rulesets

OUTPUT: violation list (element, rule, impact) and a screenshot of each violation's context
```

### 2. Manual Audit Checklist
```
FOCUS MANAGEMENT:
☐ Tab order matches visual order
☐ Focus visible on ALL interactive elements (both tones)
☐ Focus not lost on route change (View Transitions)
☐ Focus restored on modal close
☐ Skip link for main content

KEYBOARD NAVIGATION:
☐ All interactive: Enter/Space activates
☐ Arrow keys for menus, carousels, tabs
☐ Escape closes modals, menus, overlays
☐ No keyboard traps

SEMANTIC HTML:
☐ Proper heading hierarchy (h1 → h2 → h3)
☐ landmarks: main, nav, aside, header, footer
☐ button for actions, a for navigation
☐ form labels associated (label for= / aria-label)

ARIA:
☐ Custom components: role, aria-*
☐ Live regions for dynamic content (aria-live)
☐ aria-expanded, aria-controls for disclosures
☐ aria-hidden for decorative elements
☐ ARIA verified with a screen reader, never added untested

COLOR & CONTRAST:
☐ Text 4.5:1 (3:1 large) on both tones
☐ UI components 3:1 on both tones
☐ Focus indicator 3:1 on both tones
☐ No color-only information

REDUCED MOTION:
☐ prefers-reduced-motion: all durations → 0
☐ Animations jump to end
☐ No auto-playing motion >5s without pause

LANGUAGE:
☐ html lang="en" / lang="vi"
☐ lang on content switches
☐ i18n keys for all user-facing text
```

### 3. Viewport Testing
```
REQUIRED VIEWPORTS: 1440px (desktop), 500px (mobile), 768px breakpoint transition

RESPONSIVE A11Y:
☐ Touch targets ≥44px at 500px
☐ Focus visible at 500px
☐ No horizontal scroll
☐ Text readable without zoom
☐ Navigation usable at 500px
```

### 4. Screen Reader Testing
```
TOOLS: NVDA (Windows) / VoiceOver (Mac)
CRITICAL PATHS: home → gate → stages; plain page navigation; project page media viewer; admin forms

CHECK:
☐ All content announced
☐ Interactive elements announced with role/state
☐ Dynamic updates announced (aria-live)
☐ Forms: labels, errors, instructions announced
```

## Output Format
```markdown
## Accessibility Audit: <feature/page>

### Automated (axe)
- Violations: <count> (Critical: <n>, Serious: <n>, Moderate: <n>, Minor: <n>)
- Pages tested: <list>
- Locales: en, vi

### Manual
- Focus order / focus visible / keyboard nav: pass/fail — <notes>
- Semantic HTML / ARIA: pass/fail — <notes>
- Contrast (ink) / contrast (paper): pass/fail — <notes>
- Reduced motion / language: pass/fail — <notes>

### Viewport
- 1440px / 500px / 768px transition: pass/fail

### Screen Reader
- NVDA or VoiceOver, critical paths: pass/fail

### Verdict
- [ ] Pass — WCAG AA compliant
- [ ] Conditional — <fixes needed>
- [ ] Fail — blocking violations
```

## Quality Gates
```
MUST PASS:
- pnpm test:a11y (0 violations)
- Manual checklist all pass
- Both viewports (1440px, 500px)
- Both locales (en, vi)
- Reduced motion verified
- Plain mode: no JS required
```

## References
- `DESIGN.md` (contrast, touch targets, keyboard, reduced motion); `docs/design/design-system/tokens.md` (`--color-focus`, `--control-size`, motion tokens); `docs/foundation/testing.md` (`pnpm test:a11y` gate)
- D50: experience smoke (`@webgl`) runs locally only; a11y tests cover the plain pages. D31: a11y test paths must not trigger ad blockers.
