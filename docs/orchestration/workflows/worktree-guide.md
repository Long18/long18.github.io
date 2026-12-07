# Worktree Integration Guide

Status: Draft

Guide for using git worktrees with Claude Code subagents for isolated parallel execution.

## Overview

Worktrees provide isolated git working directories for parallel subagent tasks, preventing file conflicts and enabling independent commit histories.

## When to Use Worktrees

```
REQUIRED:
- Multiple subagents modifying overlapping file trees
- Long-running tasks (>60 min) that might conflict
- Experimental/refactoring work with uncertain outcome
- Tasks modifying shared configs (package.json, tsconfig, vite.config)

OPTIONAL:
- Standard parallel tasks (different layers) — can share repo
- Quick tasks (<30 min) — overhead not worth it
```

## Worktree Structure

```
.claude/worktrees/
├── task-feature-project-page/     # Worktree for project page feature
│   ├── src/
│   ├── tests/
│   └── ... (full repo copy)
├── task-refactor-core-scroll/     # Worktree for core refactor
│   └── ...
└── task-admin-media-upload/       # Worktree for admin feature
    └── ...
```

## Creating a Worktree

### Via Orchestrator (Recommended)
```
ORCHESTRATOR:
EnterWorktree({ name: "feature-project-page" })
→ Creates .claude/worktrees/feature-project-page/
→ Branches from main (or specified base)
→ Returns worktree path and branch name
```

### Manual Creation
```bash
# From repo root
git worktree add .claude/worktrees/<task-name> -b <branch-name> main

# Example
git worktree add .claude/worktrees/feature-project-page -b feature/project-page main
```

## Working in a Worktree

### Subagent Dispatch
```
ORCHESTRATOR:
1. EnterWorktree({ name: "feature-project-page" })
2. Agent({
     subagent_type: "frontend-engineer",
     prompt: "Work in .claude/worktrees/feature-project-page/ ...",
     model: "sonnet"
   })
```

### Subagent Workflow in Worktree
```
SUBAGENT:
1. cd .claude/worktrees/feature-project-page/
2. Read task brief
3. Implement changes
4. Run pnpm verify (in worktree)
5. Commit changes (conventional commits)
6. Report: FILES changed, COMMANDS run, METRICS
```

## Managing Worktrees

### List Worktrees
```bash
git worktree list
# Output:
# /path/to/repo                    <main-branch> [main]
# /path/to/repo/.claude/worktrees/feature-project-page  feature/project-page
```

### Switch Between Worktrees
```
ORCHESTRATOR:
EnterWorktree({ path: ".claude/worktrees/feature-project-page" })
→ Switches session to worktree directory
```

### Exit Worktree
```
ORCHESTRATOR:
ExitWorktree({ action: "keep" })        # Preserve branch, keep worktree
ExitWorktree({ action: "remove" })      # Delete worktree, keep branch
ExitWorktree({ action: "remove", discard_changes: true })  # Delete everything
```

## Merge Strategy

### Pre-Merge Verification
```
ORCHESTRATOR (in main repo):
1. git fetch origin
2. git checkout main
3. git pull origin main
4. git checkout feature/project-page (worktree branch)
5. git rebase main
6. Run pnpm verify (in worktree or main)
7. If pass → merge
```

### Merge Commands
```bash
# In main repo
git checkout main
git merge feature/project-page --ff-only  # Fast-forward only (linear history)
# OR if rebase needed:
git rebase main feature/project-page
git checkout main
git merge feature/project-page --ff-only

# Push
git push origin main

# Cleanup
git worktree remove .claude/worktrees/feature-project-page
git branch -d feature/project-page  # Optional: delete local branch
```

### Conflict Resolution
```
IF REBASE CONFLICTS:
1. git status → see conflicted files
2. Resolve conflicts manually
3. git add <resolved-files>
4. git rebase --continue
5. Run pnpm verify
6. Merge as above
```

## Worktree Best Practices

### Naming Convention
```
BRANCH: feature/<slug>        # New features
        fix/<slug>            # Bug fixes
        refactor/<slug>       # Refactoring
        chore/<slug>          # Maintenance

WORKTREE DIR: <branch-name>   # Matches branch
```

### Cleanup Policy
```
AUTO-CLEANUP:
- Worktrees removed after merge (ExitWorktree action: "remove")
- Branches deleted after merge (optional)

MANUAL CLEANUP:
git worktree prune                    # Remove stale worktree refs
git worktree remove <path> --force    # Force remove stuck worktree
```

### Resource Management
```
DISK SPACE:
- Each worktree = full repo copy (~100-500MB)
- Limit: 3-4 concurrent worktrees max
- Clean up completed worktrees promptly

NODE_MODULES:
- Each worktree needs own node_modules
- OR: use shared pnpm store (pnpm install in each)
- pnpm hardlinks: minimal extra space
```

## Integration with Subagents

### Dispatch Pattern
```
ORCHESTRATOR:
1. Determine if worktree needed
2. EnterWorktree({ name: "task-name" })
3. Dispatch subagent with worktree path in prompt
4. Subagent works in isolation
5. On completion: subagent reports
6. Orchestrator: ExitWorktree({ action: "keep" })
7. Orchestrator: review, rebase, merge
8. Orchestrator: ExitWorktree({ action: "remove" })
```

### Subagent Prompt Template
```
Work in .claude/worktrees/<task-name>/

TASK: <description>
ACCEPTANCE CRITERIA: <list>
FILES_IN_SCOPE: <explicit paths>
FILES_OUT_OF_SCOPE: <explicit paths>
VERIFICATION: pnpm verify (run in worktree)
REPORT: METRICS format
```

## Troubleshooting

### Worktree Locked
```
ERROR: "worktree <path> is locked"
FIX:
git worktree unlock .claude/worktrees/<task-name>
```

### Worktree Not Found
```
ERROR: "worktree <path> does not exist"
FIX:
git worktree prune
git worktree list  # Verify
```

### Stale Worktree
```
ERROR: "fatal: 'worktree' appears to be a git repo but has no commits"
FIX:
git worktree remove .claude/worktrees/<task-name> --force
git worktree prune
```

### Out of Disk Space
```
SYMPTOM: "No space left on device"
FIX:
1. Remove completed worktrees: ExitWorktree({ action: "remove" })
2. git worktree prune
3. Clean node_modules: rm -rf .claude/worktrees/*/node_modules
4. pnpm store prune
```

## Portfolio v4 Specifics

### Protected Files (Never in Worktrees)
```
- .cursor/
- .omc/
- evidence/
- .claude/settings.local.json
- CLAUDE.local.md
- public/archive/** (protected per CLAUDE.md)
```

### Required Verification in Worktree
```
BEFORE MERGE FROM WORKTREE:
☐ pnpm typecheck
☐ pnpm lint
☐ pnpm test:unit
☐ pnpm build
☐ node scripts/check-file-length.mjs
☐ node scripts/check-docs.mjs (if docs changed)
☐ Architecture test passes (core imports)
```

### Commit Standards
```
ALL COMMITS IN WORKTREE:
- Conventional: type(scope): description
- No "add" in message
- Subject ≤72 chars
- Author: us.thanhlong18@gmail.com
- Linear history (rebase, no merge)
```

## Automation

### Orchestrator Helpers
```
# Create worktree + dispatch subagent
# (Pseudo-code for orchestrator logic)

function dispatchWithWorktree(taskName, agent, prompt) {
  const wt = EnterWorktree({ name: taskName })
  const result = Agent({
    subagent_type: agent,
    prompt: `${prompt}\n\nWORKDIR: ${wt.path}`
  })
  ExitWorktree({ action: "keep" })  // Keep for review
  return { worktree: wt, result }
}

# After review
function mergeWorktree(taskName) {
  // Rebase, verify, merge, cleanup
}
```

## Integration with Portfolio v4
- CLAUDE.md: Git rules, linear history, author email
- subagent-driven-development skill: parallel execution, worktree isolation
- orchestrator-brief.md: dispatch protocol, cost control
- GitHub Actions: verify.yml runs on PR/push (including worktree branches if pushed)

## Known gaps
- No automated worktree lifecycle management; manual EnterWorktree/ExitWorktree
- Disk space monitoring not implemented; could exhaust on many concurrent worktrees
- Worktree merge automation not implemented; manual rebase/merge required
- No integration with GitHub Actions for worktree branch CI