# Orchestration Workflows

Status: Draft

Reusable workflow definitions for the AI Engineering Studio.

## Contents

| Entry | Purpose |
|---|---|
| [feature.md](feature.md) | End-to-end feature implementation workflow |
| [bugfix.md](bugfix.md) | Bug fix workflow with TDD enforcement |
| [parallel.md](parallel.md) | Parallel subagent execution patterns |
| [worktree-guide.md](worktree-guide.md) | Git worktree integration for isolated execution |

## Known gaps

- Workflows are defined but not yet battle-tested on real tasks
- No automated dispatcher; orchestrator manually coordinates
- Parallel execution conflict detection is manual