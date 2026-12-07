# Parallel Execution Workflow

Status: Draft

Orchestration patterns for running specialized subagents in parallel. Binding: subagent-driven-development skill, CLAUDE.md agent roles.

## When to Parallelize
```
ALLOWED PARALLEL (no shared files):
✅ Different layers: core vs render vs interface
✅ Different modules: hud/ vs panels/ vs plain/
✅ Different domains: frontend vs threejs vs backend
✅ Test vs implementation (after design complete)
✅ Independent features: feature A vs feature B

SERIALIZED (shared files or dependencies):
❌ Architecture → Implementation
❌ Design → Frontend/Three.js
❌ Implementation → QA → Security/Perf → Code Review
❌ Any tasks touching same file tree
❌ Core API changes → consumers
```

## Parallel Execution Map

### Feature Implementation (Standard Pattern)
```
                    ┌─ threejs-engineer (engine/render/, packages/engine-world/, engine/stages/)
DISCOVERY ─── ARCH ───┤
                    ├─ frontend-engineer (hud/, panels/, plain/, admin/, components/ui/)
                    └─ backend-engineer (supabase/, src/content/, scripts/)
                           │
                           ▼
                    ┌─ qa-engineer (tests for all layers)
                    ├─ security-reviewer
                    ├─ performance-reviewer
                    └─ code-reviewer (final gate)
                           │
                           ▼
                      DOCS & CLOSE
```

### Bug Fix (Minimal Parallel)
```
TRIAGE ─── REGRESSION TEST ─── ROOT CAUSE ─── FIX ─── VERIFICATION
                                                              │
                          ┌─ security-reviewer (if auth/RLS)  │
                          ├─ performance-reviewer (if render) │
                          └─ code-reviewer (always) ──────────┘
```

### Refactoring (Layer-by-Layer)
```
ARCHITECTURE REVIEW
         │
    ┌────┴────┐
    ▼         ▼
CORE      RENDER
    │         │
    ▼         ▼
INTERFACE  STAGES
    │         │
    └────┬────┘
         ▼
      QA + REVIEWS
```

## Worktree Isolation

### When to Use Worktrees
```
USE EnterWorktree WHEN:
- Parallel tasks need isolated git state
- Long-running tasks that might conflict
- Experimental approaches
- Tasks that modify shared infrastructure (package.json, configs)
```

### Worktree Process
```
1. ORCHESTRATOR: EnterWorktree({ name: "<task-name>" })
   - Creates isolated worktree with fresh branch
   - Based on current main (or specified base)

2. DISPATCH SUBAGENT in worktree:
   - Subagent works in isolated environment
   - Own branch, own commit history
   - No conflict with other worktrees

3. ON COMPLETION:
   - ExitWorktree({ action: "keep" }) to preserve branch
   - OR ExitWorktree({ action: "remove", discard_changes: true }) if failed

4. ORCHESTRATOR REVIEWS:
   - Checkout worktree branch
   - Run pnpm verify
   - Merge if approved (rebase onto main)
   - Or request changes

5. CLEANUP:
   - Delete worktree after merge
   - Branch preserved in git history
```

### Worktree Commands
```
# Create worktree for task
EnterWorktree({ name: "feature-project-page" })

# List worktrees
git worktree list

# Enter existing worktree
EnterWorktree({ path: ".claude/worktrees/feature-project-page" })

# Exit and keep branch
ExitWorktree({ action: "keep" })

# Exit and remove (discard changes)
ExitWorktree({ action: "remove", discard_changes: true })
```

## Conflict Prevention

### File Scope Declaration
```
EACH TASK BRIEF MUST INCLUDE:
FILES_IN_SCOPE:
- src/hud/HudRuler.tsx
- src/hud/HudRuler.test.tsx
- tests/hud/HudRuler.test.tsx

FILES_OUT_OF_SCOPE:
- src/hud/HudDock.tsx (owned by other task)
- src/engine/core/scroll.ts (core - architect only)
```

### Pre-Dispatch Validation
```
ORCHESTRATOR CHECKS BEFORE DISPATCH:
☐ No overlapping FILES_IN_SCOPE across parallel tasks
☐ Dependencies serialized (arch → impl → test → review)
☐ Shared configs (package.json, tsconfig, vite.config) assigned to single task
☐ Worktree needed? (if yes, create before dispatch)
```

### Post-Completion Merge Strategy
```
MERGE ORDER:
1. Architecture/design changes (base for others)
2. Core/engine changes (foundation)
3. Backend/content changes (data layer)
4. Frontend/interface changes (consumes core + data)
5. Tests (verify all above)
6. Reviews (security, perf, code)
7. Docs (reflect final state)

REBASE (not merge):
- Each worktree rebases onto main before merge
- Linear history maintained
- No merge commits
```

## Cost Control in Parallel

### Model Assignment
```
ORCHESTRATOR: Opus 5.5 (planning, review, integration)
WORKERS: Sonnet/Haiku (execution, testing, reporting)

RULES:
- Workers: non-thinking models only
- Brief size: minimal context
- No whole-file re-reads: ask workers for paths + diff stats
- Prefer many tiny tasks over one fat task
```

### Time Budgeting
```
PARALLEL TASKS (max 3-4 concurrent):
- Each: 30-90 min target
- Total wall time: max 90 min (parallel)
- If >4 tasks: batch in waves

SERIALIZED TASKS:
- Each: 15-45 min
- Total: sum of all
```

## Monitoring & Reporting

### Orchestrator Dashboard
```
EPIC: <name>
TASKS:
  [ ] discovery (product-analyst) - STATUS: pass
  [ ] architecture (software-architect) - STATUS: pass
  [ ] design (ui-ux-designer) - STATUS: in_progress
  [ ] frontend-impl (frontend-engineer) - STATUS: pending
  [ ] threejs-impl (threejs-engineer) - STATUS: pending
  [ ] backend-impl (backend-engineer) - STATUS: pending
  [ ] tests (qa-engineer) - STATUS: pending
  [ ] security (security-reviewer) - STATUS: pending
  [ ] performance (performance-reviewer) - STATUS: pending
  [ ] code-review (code-reviewer) - STATUS: pending
  [ ] docs-close (orchestrator) - STATUS: pending

BLOCKERS: <list>
NEXT ACTIONS: <list>
```

### Worker Report Aggregation
```
COLLECT FROM EACH AGENT:
STATUS: pass|fail
TASK: <name>
FILES: <paths>
COMMANDS: <commands run>
METRICS:
- typecheck: pass|fail (<ms>)
- lint: pass|fail
- unit: pass|fail (N tests)
- verify: pass|fail|skipped (why)
NOTES: ≤5 bullets
ASK: <question or none>

ORCHESTRATOR AGGREGATES:
- Combined FILES list (check conflicts)
- Combined METRICS (summarize)
- All ASK items (prioritize)
- Overall STATUS (fail if any fail)
```

## Emergency Procedures

### Task Failure
```
IF WORKER REPORTS STATUS: fail:
1. Read ASK item
2. If blocked on dependency → serialize
3. If technical issue → re-dispatch with clarified brief
4. If architectural → escalate to software-architect
5. If unrecoverable → cancel, document, replan
```

### Conflict Detected
```
IF FILE CONFLICT ON MERGE:
1. Identify conflicting tasks
2. Determine correct ownership
3. Re-assign file scope
4. Re-dispatch affected task(s)
5. Add to decisions.md if architectural
```

### Performance Issue
```
IF PERFORMANCE REGRESSION:
1. Performance-reviewer: identify root cause
2. Block merge until fixed
3. Add regression test
4. Update performance budgets if justified
```

## Integration with Portfolio v4
- CLAUDE.md: agent roles, cost control, dispatch protocol
- subagent-driven-development skill: full protocol
- orchestrator-brief.md: worker contract, parallelization rules
- Git: linear history, rebase, no merge commits
- Worktrees: .claude/worktrees/ (auto-cleaned)

## Known gaps
- No automated conflict detection before dispatch; relies on orchestrator diligence
- Worktree cleanup automation not implemented; manual ExitWorktree required
- Performance regression detection only at review time; not continuous