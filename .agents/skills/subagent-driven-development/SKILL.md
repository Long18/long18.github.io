---
name: subagent-driven-development
description: Subagent orchestration — task splitting, parallel execution, integration, verification
---

# Subagent-Driven Development Skill

Orchestration workflow for delegating work to specialized Claude Code subagents. Binding: `CLAUDE.md` "Agent roles (cost)" and "Workflow for every task"; the orchestrator contract is `docs/orchestration/orchestrator-brief.md`.

## When to Use
- Complex features requiring multiple specializations
- Parallel execution of independent tasks
- Cross-layer implementation (core → world/stages → interface)
- When orchestrator tokens must stay low

## Subagent Types (Portfolio v4)

| Agent | Domain | When to Invoke |
|---|---|---|
| product-analyst | Requirements, acceptance criteria | Ambiguous specs, new features |
| software-architect | Architecture, boundaries, design | New modules, cross-cutting, refactors, core (src/engine/core) |
| ui-ux-designer | Specs, a11y, responsive, design system | New UI, design reviews, a11y audits |
| frontend-engineer | React, TS, Tailwind, Refine, shadcn | hud/, panels/, plain/, admin/ |
| threejs-engineer | Three.js, world, stages, camera, resources | packages/engine-world/src, src/engine/stages |
| backend-engineer | Supabase, Postgres, Edge Functions, migrations | supabase/, src/content/, scripts/ |
| qa-engineer | Vitest, Playwright, regression, test arch | Test creation, CI, e2e |
| security-reviewer | Auth, RLS, secrets, supply chain | Pre-deploy, auth/RLS changes |
| performance-reviewer | Bundle, WebGL, memory, quality tiers | Perf budgets, profiling, optimization |
| code-reviewer | Independent review, SOLID, compliance | Final gate, pre-merge |

## Orchestration Protocol

### 1. Task Splitting (Orchestrator)
```
INPUT: Owner request + feature README

PROCESS:
1. Read feature README, decisions.md, architecture.md
2. Identify independent work streams (no shared files)
3. Create task briefs (one file per task in docs/orchestration/briefs/) with:
   - Clear acceptance criteria
   - File scope (explicit paths)
   - Dependencies on other tasks
   - Verification commands
4. Assign to appropriate agents
5. Dispatch in parallel where independent
```

### 2. Parallel Execution Rules
```
ALLOWED PARALLEL:
- Different layer: core vs world/stages vs interface
- Different modules: hud/ vs panels/ vs plain/
- Different domains: frontend vs threejs vs backend
- Test vs implementation (after design complete)

SERIALIZED (shared files):
- Architecture → Implementation
- Design → Frontend/Three.js
- Implementation → QA → Security/Perf → Code Review
- Any tasks touching same file tree
```

### 3. Subagent Invocation
```
AGENT TOOL:
Agent({
  subagent_type: "<agent-name>",
  prompt: "<task brief with: context, acceptance criteria, file scope, verification>",
  model: "sonnet",  // non-thinking for workers
  effort: "low"
})

WORKER CONTRACT (docs/orchestration/orchestrator-brief.md):
- Do only the task named
- Do not rethink architecture
- No thinking/reasoning mode
- Execute → test → report
- Report in METRICS format
- Time limits: 10 min/command, 30 min/task
```

### 4. Report Collection & Verification
```
COLLECT from each agent (worker report shape, CLAUDE.md "Agent roles (cost)"):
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

ORCHESTRATOR VERIFIES:
☐ All agents report STATUS: pass
☐ No file conflicts (cross-check FILES lists)
☐ pnpm verify passes on combined changes
☐ Documentation updated (feature README, decisions.md, status)
☐ No architectural violations (run architecture test)
```

### 5. Integration & Completion
```
1. Integrate subagent changes (stage named paths; rebase, never merge)
2. Run pnpm verify (full suite)
3. Update docs/decisions.md for any new decisions
4. Update docs/README.md status table
5. Run node scripts/check-docs.mjs
6. Run node scripts/check-commits.mjs (if commits made)
7. Report to owner: summary, metrics, any ASK items
```

## Worktree Isolation (When Needed)
```
USE EnterWorktree WHEN:
- Parallel tasks need isolated git state
- Long-running tasks that might conflict
- Experimental approaches

PROCESS:
1. EnterWorktree({ name: "<task-name>" })
2. Dispatch subagent in worktree
3. On completion: ExitWorktree({ action: "keep" }) to preserve branch
4. Orchestrator reviews the branch and rebases it onto main if approved
```

## Cost Control
```
ORCHESTRATOR (Opus 5.5): Planning, briefs, review, integration
WORKERS (Sonnet/Haiku): Execution, testing, reporting

RULES:
- Workers: non-thinking models only
- Brief size: minimal context (feature README + decisions + arch)
- No whole-file re-reads: ask workers for paths + diff stats
- Prefer many tiny tasks over one fat task
- Target: ≤15 files, ≤30-90 min per worker
```

## Output
Orchestrator report to owner, in the reply (worker METRICS reports are filed in docs/orchestration/reports/):
```
EPIC: <name>
PROGRESS: <X/Y tasks complete>
BLOCKERS: <list>
NEXT 3 TASKS: <list>
METRICS SUMMARY:
- Total typecheck: <ms>
- Total lint: pass/fail
- Total tests: <N> pass/fail
- Verify: pass/fail
```