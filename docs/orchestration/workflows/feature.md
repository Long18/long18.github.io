# Feature Workflow

Status: Draft

Reusable end-to-end workflow for new feature implementation in Portfolio v4.

## Trigger
Owner requests new feature or feature enhancement.

## Inputs Required
- Feature name/slug
- Reference to `docs/features/<feature>/README.md` (must exist or be created)
- Owner's high-level intent

## Workflow Steps

### 1. Discovery & Requirements (product-analyst)
```
AGENT: product-analyst
SKILL: product-discovery

INPUTS:
- Feature README (draft or existing)
- Related decisions.md entries
- Architecture constraints

OUTPUTS:
- docs/orchestration/briefs/<feature>-discovery.md
  - Problem statement
  - Acceptance criteria (Given/When/Then)
  - Scope (in/out)
  - Dependencies
  - Open questions for owner

GATE: Owner approves acceptance criteria and scope
```

### 2. Architecture & Technical Design (software-architect)
```
AGENT: software-architect
SKILL: architecture-review

INPUTS:
- Approved discovery brief
- docs/foundation/architecture.md
- docs/foundation/project-structure.md

OUTPUTS:
- docs/orchestration/briefs/<feature>-architecture.md
  - Layer responsibilities table
  - Data flow diagram
  - File-level change plan
  - Import/export boundaries
  - Risk assessment

GATE: Architecture review passes (architecture-review skill)
```

### 3. UI/UX Design (ui-ux-designer) — if UI involved
```
AGENT: ui-ux-designer
SKILL: ui-ux-design

INPUTS:
- Architecture design
- DESIGN.md, tokens.md, motion-inventory.md
- Port prototypes/screens/

OUTPUTS:
- docs/orchestration/briefs/<feature>-design.md
  - Visual reference
  - Tokens used
  - Responsive behavior (1440px, 500px)
  - Accessibility spec
  - States (default, hover, active, disabled, loading, empty)
  - Motion spec

GATE: Design spec reviewed, no token violations
```

### 4. Implementation Planning (Orchestrator)
```
PROCESS:
1. Split into independent implementation tasks:
   - Core/engine tasks → threejs-engineer
   - Frontend/UI tasks → frontend-engineer
   - Backend/data tasks → backend-engineer
   - Test tasks → qa-engineer
2. Create task briefs with explicit file scope
3. Identify parallel vs serialized tasks
4. Dispatch subagents
```

### 5. Implementation (Parallel Subagents)
```
THREEJS-ENGINEER TASKS:
- engine/render/, packages/engine-world/, engine/stages/
- Skills: threejs-engineering, tdd, systematic-debugging

FRONTEND-ENGINEER TASKS:
- hud/, panels/, plain/, admin/, components/ui/
- Skills: frontend-engineering, tdd, ui-ux-design

BACKEND-ENGINEER TASKS:
- supabase/, src/content/, scripts/
- Skills: supabase-engineering, database-safety, tdd

QA-ENGINEER TASKS:
- tests/ mirroring implementation
- Skills: playwright-testing, accessibility-review, tdd

VERIFICATION PER TASK:
- pnpm typecheck
- pnpm lint
- pnpm test:unit
- pnpm build (if applicable)
- Skills: code-review (self-review)
```

### 6. Integration & Cross-Cutting Review
```
ORCHESTRATOR:
- Merge all subagent changes
- Run pnpm verify (full suite)
- Check for file conflicts
- Verify architecture test passes

SECURITY-REVIEWER:
- Review all changes (security-review skill)
- Check: RLS, auth, secrets, supply chain, Edge Functions

PERFORMANCE-REVIEWER:
- Review all changes (performance-audit skill)
- Check: bundle, WebGL, memory, quality tiers
```

### 7. Final Code Review (code-reviewer)
```
AGENT: code-reviewer
SKILL: code-review

INPUTS:
- All changed files
- Task briefs + acceptance criteria

OUTPUTS:
- Code review report
- Verdict: Approve / Request Changes / Block

GATE: code-reviewer approves
```

### 8. Documentation & Closure
```
ORCHESTRATOR:
- Update feature README.md
- Update docs/decisions.md for new decisions
- Update docs/README.md status table
- Run node scripts/check-docs.mjs
- Run node scripts/check-commits.mjs (if commits)
- Report to owner with metrics summary
```

## Parallel Execution Map

```
                    ┌─ threejs-engineer (core/render/stages)
DISCOVERY ─── ARCH ───┤
                    ├─ frontend-engineer (hud/panels/plain/admin)
                    └─ backend-engineer (supabase/content)
                           │
                           ▼
                    ┌─ qa-engineer (tests for all)
                    ├─ security-reviewer
                    ├─ performance-reviewer
                    └─ code-reviewer (final)
                           │
                           ▼
                      DOCS & CLOSE
```

## Time Budgets
| Phase | Target |
|---|---|
| Discovery | 30-60 min |
| Architecture | 30-60 min |
| Design (if UI) | 30-60 min |
| Implementation (per task) | 30-90 min |
| Reviews (security/perf/code) | 15-30 min each |
| Integration & Docs | 15-30 min |

## Definition of Done
- All acceptance criteria met (verified by tests)
- `pnpm verify` passes
- Architecture compliance verified
- Security review passes
- Performance budgets met
- Documentation updated
- Owner notified with metrics

## Known gaps
- Workflow assumes all agents available; fallback for missing agents not defined
- Parallel execution map is idealized; real conflicts may require serialization
- No automated dispatcher; orchestrator manually coordinates