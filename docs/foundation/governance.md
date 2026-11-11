# Governance

Status: Planned

How this repository is ruled.

## 1. Files

| File | Purpose |
|---|---|
| `CLAUDE.md` (`AGENTS.md` → same file) | Product, commands, architecture, workflow, git |
| `DESIGN.md` | One-page design contract |
| `docs/README.md` | Index and status |
| `docs/decisions.md` | One row per decision |
| `CLAUDE.local.md` | Personal overlay (git-ignored) |

## 2. Workflow

1. Take the task the owner names → read the feature README.
2. Tests, then code, then named checks.
3. Update feature docs, decisions, and status in the same change.
4. Stop and ask when the specification is ambiguous.
5. No new packages outside the task unless the task says so.
6. Report done when the definition of done is met.

## 3. Knowledge

- One place per rule. Skills point at `CLAUDE.md`; they do not restate git rules.
- No agent memory stores, handoff notes or post-mortem folders outside the repository.
- A lesson becomes "do not X: consequence" in the feature document, plus a test when possible.
- Skills live once under `.agents/skills/`; `.claude/skills` links there.

## 4. Agent cost

- Orchestrator plans and reviews metrics.
- Workers execute one task with a non-thinking model and return the report shape in `CLAUDE.md`.
- Prefer many small tasks over one large one.

## Known gaps

- Branching policy not written; one person on `main` may be enough.
- Extra skills (`ui-ux`, `react-doctor`, `supabase`, …) are pinned when those milestones start.
