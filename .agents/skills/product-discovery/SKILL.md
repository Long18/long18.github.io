---
name: product-discovery
description: Brainstorming, product discovery, requirements elicitation, acceptance criteria definition
---

# Product Discovery Skill

Structured brainstorming and discovery process for new features. Based on Superpowers brainstorming methodology.

## When to Use
- Starting a new feature with ambiguous requirements
- Owner asks "what should we build?" or "how should this work?"
- Before architecture/implementation to define clear scope
- When acceptance criteria are missing

## Process

### 1. Problem Framing (5-10 min)
```
Problem: <one sentence>
User: <who has this problem>
Context: <when/where it occurs>
Current workaround: <how they solve it now>
Success metric: <how we measure success>
```

### 2. Divergent Exploration (10-15 min)
Generate options without judgment:
- **User journeys**: Map 3-5 paths through the feature
- **Edge cases**: List 5+ failure/edge scenarios
- **Alternatives**: 3+ different approaches (build/buy/adapt)
- **Constraints**: Technical, time, budget, architectural

### 3. Convergent Selection (5-10 min)
Score each option (1-5) on:
- User value
- Technical feasibility
- Architectural fit
- Maintenance burden
- Time to ship

Select top 2, present trade-offs to owner.

### 4. Acceptance Criteria (Given/When/Then)
Write testable criteria:
```
AC-1: Given <precondition>, when <action>, then <observable outcome>
AC-2: Given <precondition>, when <action>, then <observable outcome>
...
```

### 5. Scope Definition
```
IN SCOPE:
- <specific deliverable>
- <specific behavior>

OUT OF SCOPE:
- <explicitly excluded>
- <deferred to later>
```

### 6. Dependencies & Risks
```
DEPENDENCIES:
- <feature/module>: <what we need from it>

RISKS:
- <risk>: <mitigation or owner decision needed>
```

## Output
Put the discovery brief, with all the sections above, in your reply (not a file; `docs/orchestration/briefs/` holds only per-task worker briefs written by the orchestrator).

## Integration with Portfolio v4
- Read `docs/features/<feature>/README.md` first
- Check `docs/decisions.md` for prior decisions
- Reference `DESIGN.md` for design constraints
- Follow CLAUDE.md workflow: tests first, then implement
- Stop and ask owner when ambiguous (CLAUDE.md "Workflow for every task", step 4)

## Example Invocation
```
"Use product-discovery skill to define the project page media gallery feature"
```