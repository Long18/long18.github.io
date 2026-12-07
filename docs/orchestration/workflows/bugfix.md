# Bug Fix Workflow

Status: Draft

Reusable workflow for bug fixes in Portfolio v4. Binding: CLAUDE.md §2 "A bug fix's test is seen to fail without the fix."

## Trigger
Bug reported (by owner, test failure, user report, monitoring).

## Inputs Required
- Bug description
- Reproduction steps (or "unknown")
- Affected area (core/render/stages/hud/plain/admin/supabase)
- Severity: Critical / High / Medium / Low

## Workflow Steps

### 1. Triage & Reproduction (Orchestrator → qa-engineer)
```
AGENT: qa-engineer
SKILL: systematic-debugging, playwright-testing

PROCESS:
1. Create minimal reproduction (test or script)
2. Document: steps, expected, actual, environment
3. If cannot reproduce → ask owner for more info
4. Identify root cause area (layer/module)

OUTPUT:
- docs/orchestration/briefs/<bug>-repro.md
  - Reproduction steps
  - Root cause hypothesis
  - Affected files (initial guess)
  - Severity assessment

GATE: Reproducible or owner clarifies
```

### 2. Regression Test First (qa-engineer)
```
AGENT: qa-engineer
SKILL: tdd

RULE (Binding): Write test that FAILS without fix

PROCESS:
1. Write failing test (Vitest or Playwright)
   - Unit test for core/engine logic
   - Component test for UI
   - E2E test for user-facing flow
2. Run test → CONFIRM FAIL
3. Commit test (separate commit: `test(<scope>): add regression test for <bug>`)

OUTPUT:
- Failing test in tests/
- Commit with test only
```

### 3. Root Cause Analysis (Relevant Engineer)
```
AGENT: [threejs-engineer | frontend-engineer | backend-engineer]
SKILL: systematic-debugging

PROCESS:
1. Read reproduction brief
2. Isolate using binary search (git bisect, comment out, minimal case)
3. Form falsifiable hypothesis
4. Verify hypothesis with targeted test/log
5. Identify exact fix location

OUTPUT:
- Root cause: <file:function:line>
- Hypothesis: <specific cause>
- Fix plan: <minimal change>
```

### 4. Minimal Fix (Relevant Engineer)
```
AGENT: [threejs-engineer | frontend-engineer | backend-engineer]
SKILL: tdd, systematic-debugging

PROCESS:
1. Apply MINIMAL fix (YAGNI)
2. Run regression test → CONFIRM PASS
3. Run related unit tests → NO REGRESSIONS
4. Run pnpm typecheck, pnpm lint
5. If UI: verify at 1440px and 500px
5. If Three.js: verify stage lifecycle, resource disposal

OUTPUT:
- Fix commit: `fix(<scope>): <description>`
- Files changed (minimal)
```

### 5. Verification (qa-engineer)
```
AGENT: qa-engineer
SKILL: playwright-testing, accessibility-review

PROCESS:
1. Run full test suite: pnpm test:unit
2. Run e2e if user-facing: pnpm test:a11y
3. Run pnpm verify (if scope warrants)
4. Verify fix at both viewports (1440px, 500px)
5. Verify reduced motion behavior
6. Verify both modes (Experience + Plain)

OUTPUT:
- Verification report
- All tests pass
```

### 6. Cross-Cutting Reviews (if applicable)
```
SECURITY-REVIEWER (if auth/RLS/secrets/Edge Functions):
- security-review skill

PERFORMANCE-REVIEWER (if render/animation/bundle):
- performance-audit skill

CODE-REVIEWER (always for non-trivial fixes):
- code-review skill
```

### 7. Documentation & Closure
```
ORCHESTRATOR:
- Update feature README.md if behavior changed
- Update docs/decisions.md if architectural lesson
- Add "do not X: consequence" to feature doc (CLAUDE.md §Rules)
- Run node scripts/check-docs.mjs
- Run node scripts/check-commits.mjs
- Report to owner with metrics

COMMIT MESSAGE PATTERN:
fix(<scope>): <description>

- <what changed>
- Regression test in tests/<path>
- Verified: <viewports/modes tested>
```

## Time Budgets
| Phase | Target |
|---|---|
| Triage & Repro | 15-30 min |
| Regression Test | 15-30 min |
| Root Cause | 15-60 min |
| Minimal Fix | 15-45 min |
| Verification | 15-30 min |
| Reviews | 15-30 min each |
| Docs & Close | 10-15 min |

## Critical Rules (Never Violate)
```
❌ NEVER weaken/fake test to pass
❌ NEVER implement fix without failing regression test first
❌ NEVER skip pnpm verify for non-trivial fixes
❌ NEVER skip architecture test
❌ NEVER commit without conventional commit format
❌ NEVER use "add" in commit message
```

## Escalation Triggers
```
ESCALATE TO OWNER WHEN:
- Cannot reproduce after 30 min
- Root cause ambiguous after 60 min
- Fix requires architectural change
- Fix touches protected operations (RLS, migrations, DNS, archive)
- Performance regression >10% on budgets
- Security implication discovered
```

## Definition of Done
- Regression test passes (was failing before fix)
- All existing tests pass
- `pnpm verify` passes (or named subset)
- Architecture compliance verified
- Documentation updated
- Owner notified

## Known gaps
- Reproduction automation not implemented; manual triage required
- Root cause analysis relies on engineer expertise; no automated analysis
- Escalation triggers are guidelines; judgment required