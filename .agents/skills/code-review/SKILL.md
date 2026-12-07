---
name: code-review
description: Independent code review — correctness, quality, architecture, tests, docs
---

# Code Review Skill

Independent implementation review for Portfolio v4. Used by the `code-reviewer` agent. Based on the Superpowers code-review method and `CLAUDE.md` "Definition of done".

## When to Use
- Final review before any change is complete
- Post-implementation review of subagent work
- Pre-merge review
- Refactoring verification
- Architecture compliance verification

## Review Process

### 1. Preparation
```
INPUT: Task brief, changed files list

READ FIRST:
☐ Task brief (acceptance criteria, scope)
☐ CLAUDE.md — workflow, git rules, definition of done
☐ docs/foundation/architecture.md — layer rules, patterns
☐ DESIGN.md — design contract
☐ docs/decisions.md — relevant decisions
☐ Run pnpm verify (confirm gates pass)
```

### 2. Architecture Compliance Review
```
CHECKLIST (binding: architecture.md §2 Rules):

☐ PURE CORE: src/engine/core/** imports NOTHING from three, React, Howler, DOM
☐ INTENT/SNAPSHOT: Interface reads store, sends intents, NEVER imports three or calls renderer
☐ RENDER/STAGES: Read core state, NEVER decide active stage/gate/progress
☐ CONTENT: From src/content/ — no hardcoded user-facing strings
☐ STAGE LIFECYCLE: enter/scrub/update/teardown all present
☐ TEARDOWN: Releases ALL — geometries, materials, textures, renderTargets, listeners, timers, async
☐ NO FRAME-LOOP ALLOCATION: Nothing created in requestAnimationFrame
☐ SEGMENT STRATEGY: Jump replays earlier segments
☐ TWO MODES: Experience (WebGL) + Plain (accessible) from same content
```

### 3. Code Quality Review (SOLID + Project Standards)
```
SOLID:
☐ Single Responsibility: One reason to change per file/module
☐ Open/Closed: Extensible without modification (strategy pattern for stages)
☐ Liskov Substitution: Subtypes behave as base types
☐ Interface Segregation: Small, focused interfaces
☐ Dependency Inversion: Core depends on abstractions

PROJECT STANDARDS:
☐ DRY: No duplicated logic (extract to shared utilities)
☐ YAGNI: No speculative code — only what task requires
☐ Naming: Files/folders kebab-case, components PascalCase, hooks use-*.ts
☐ File size: ≤200 lines (check-file-length.mjs)
☐ One public export per file
☐ TypeScript strict: no any (except test fixtures with justification)
☐ Proper generics, exported types for public APIs
☐ Zod schemas for runtime validation
```

### 4. Test Quality Review
```
☐ TDD FOLLOWED: Tests written FIRST (CLAUDE.md "Workflow for every task", step 2)
☐ REGRESSION TEST: Bug fix test seen failing before fix
☐ REAL CONTENT: Tests against real content, not empty mocks
☐ FAILED READ = ERROR: Never empty success
☐ ARCHITECTURE TEST: tests/architecture.test.ts passes
☐ UNIT COVERAGE: Core logic covered
☐ E2E COVERAGE: User-facing flows covered
```

### 5. Documentation Review
```
☐ FEATURE README: docs/features/<feature>/README.md updated
☐ DECISIONS: docs/decisions.md updated for new decisions
☐ STATUS TABLE: docs/README.md status table current
☐ NO FALSE GAPS: "Known gaps" doesn't describe built as incomplete
☐ CHECK-DOCS: node scripts/check-docs.mjs passes
```

### 6. Git/Commit Review
```
☐ CONVENTIONAL COMMITS: type(scope): description
☐ NO "ADD": Never use "add" in subject or body
☐ SUBJECT: ≤72 chars, lowercase start, no period
☐ BODY: - bullets only (one blank line after subject)
☐ NO MERGE COMMITS: Rebase only
☐ AUTHOR EMAIL: us.thanhlong18@gmail.com (local config)
☐ CHECK-COMMITS: node scripts/check-commits.mjs passes
```

## Report
Use the code review report format in `.claude/agents/code-reviewer.md`.

## Constraints
- Never implement code: review and report only.
- Always run `pnpm verify` before reviewing.
- `CLAUDE.md` "Definition of done" is binding.
- Escalate architectural disagreements to the owner.

## Owner Approval Required
- Approving a change that violates the architecture (escalate instead)
- Weakening test requirements
- Bypassing `pnpm verify` gates

## Integration with Portfolio v4
- Binding: CLAUDE.md §Definition of Done
- Binding: docs/foundation/architecture.md §2 Rules
- Binding: DESIGN.md design contract
- Enforced by: pnpm verify, check-docs.mjs, check-commits.mjs, check-file-length.mjs
- Performed by: code-reviewer agent (final gate before completion)