---
name: architecture-review
description: Architecture review, dependency boundary verification, technical design validation
---

# Architecture Review Skill

Systematic architecture review process for verifying architectural compliance before and after implementation. Based on Superpowers architecture review methodology.

## When to Use
- Before implementing new modules or cross-cutting features
- After implementation to verify compliance
- When refactoring layer boundaries
- Pre-merge review for architectural changes

## Process

### 1. Pre-Implementation Review (Design Time)
```
Input: Technical design document from software-architect

CHECKLIST:
☐ Layer responsibilities clearly defined (per architecture.md §1)
☐ Import boundaries documented (may import / must not import)
☐ Data flow follows intents-in / snapshot-out pattern
☐ Segment strategy: each stage = length + enter/scrub/update/teardown
☐ Core purity: src/engine/core/** imports ONLY TypeScript + own modules
☐ No frame-loop allocation (all in enter, dispose in teardown)
☐ Content from src/content/ — no hardcoded user-facing strings
☐ Two modes supported: Experience (WebGL) + Plain (accessible)
```

### 2. Post-Implementation Review (Code Time)
```
Input: Changed files list

AUTOMATED CHECKS:
- pnpm lint (includes no-restricted-imports for core)
- Architecture test: tests/architecture/import-boundaries.test.ts
- check-file-length.mjs (≤200 lines)

MANUAL CHECKS:
☐ No three/React/Howler/DOM imports in src/engine/core/**
☐ Interface (hud/panels/plain) reads store, sends intents, NEVER calls renderer
☐ Render/Stages read core state, NEVER decide active stage/gate/progress
☐ Stage teardown releases: geometries, materials, textures, renderTargets, listeners, timers, async
☐ No resource creation in requestAnimationFrame loop
☐ Intents have payload types defined in src/engine/core/intents.ts
☐ Snapshot type defined in src/store/snapshot.ts
```

### 3. Decision Recording
If review reveals architectural ambiguity or new pattern:
```
Record in docs/decisions.md:
| D# | Date | Topic | Decision | Why |
|---|---|---|---|---|
| Dxx | YYYY-MM-DD | <topic> | <decision> | <reason> |
```

### 4. Risk Assessment
```
HIGH RISK (escalate to owner):
- New layer or cross-cutting concern
- Core API changes
- Pattern not in scope (see architecture.md §Patterns out of scope)

MEDIUM RISK (document, proceed with caution):
- New stage with unique lifecycle
- New render pass or post-processing effect
- New content type in src/content/

LOW RISK (standard review):
- Component within existing layer
- Bug fix within established pattern
- Test additions
```

## Output
Create `docs/orchestration/reports/architecture-review-<feature>.md`:
```markdown
## Architecture Review: <feature>

### Pre-Implementation
- Design doc reviewed: <link>
- Checklist: ✅/❌ (details)

### Post-Implementation
- Files reviewed: <list>
- Automated checks: ✅/❌
- Manual checks: ✅/❌
- Violations: <list with file:line>

### Verdict
- [ ] Approve
- [ ] Conditional: <conditions>
- [ ] Reject: <blocking issues>

### New Decisions
- <reference to decisions.md entries>
```

## Integration with Portfolio v4
- Binding: `docs/foundation/architecture.md` §2 Rules
- Reference: `docs/foundation/project-structure.md` for folder tree
- Decisions: D9-D15, D33-D38, D41-D49
- Enforced by: `pnpm lint`, `tests/architecture/`, `check-file-length.mjs`