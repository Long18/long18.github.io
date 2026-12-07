# Phase 5 Evaluation Plan

Status: Draft

Evaluation of the AI Engineering Studio with three representative tasks.

## Evaluation Tasks

### Task 1: Frontend Feature — HUD Ruler Enhancement
**Agent:** `frontend-engineer` + `ui-ux-designer` + `qa-engineer`
**Scope:** Enhance the scroll ruler component in `src/hud/HudRuler.tsx`

**Acceptance Criteria:**
1. Ruler shows beat markers for all 5 stages
2. Current stage highlighted with accent color
3. Click on beat → jump to that stage (sends `jumpTo` intent)
4. Responsive: compact at 500px, full at 1440px
5. Keyboard accessible (Tab, Enter, Arrow keys)
6. Reduced motion: instant transitions

**Files Expected:**
- `src/hud/HudRuler.tsx` (enhance)
- `src/hud/HudRuler.test.tsx` (tests first)
- `tests/hud/HudRuler.test.tsx` (component tests)
- `docs/features/hud/README.md` (update)

**Verification:**
- `pnpm typecheck` ✅
- `pnpm lint` ✅
- `pnpm test:unit` ✅
- `pnpm test:a11y` ✅ (after build)
- Visual check at 1440px & 500px

---

### Task 2: Three.js Feature — Stage 0 Gate Particle Effect
**Agent:** `threejs-engineer` + `qa-engineer` + `performance-reviewer`
**Scope:** Add ambient particle system to Stage 0 (Press Start) gate

**Acceptance Criteria:**
1. Particles emit from gate ring center
2. Particle count scales with quality tier (Low: 50, Med: 200, High: 500)
3. Particles follow GSAP timeline synced with gate animation
4. Full cleanup in stage teardown (no memory leaks)
5. Shader uses `--scene-gate-particle` token color
6. Instanced rendering for performance

**Files Expected:**
- `src/engine/stages/press-start/PressStartParticles.ts` (new)
- `src/engine/stages/press-start/shaders/particles.vert.glsl` (new)
- `src/engine/stages/press-start/shaders/particles.frag.glsl` (new)
- `src/engine/stages/press-start/index.ts` (integrate)
- `tests/engine/stages/press-start-particles.test.ts` (tests)
- `docs/features/stages/README.md` (update)

**Verification:**
- `pnpm typecheck` ✅
- `pnpm lint` ✅ (including no-restricted-imports)
- `pnpm test:unit` ✅
- `pnpm build` ✅
- Architecture test: core imports clean ✅
- Memory leak test: stage cycle → heap stable ✅
- Performance: draw calls within budget at all tiers ✅
- Framing test at 1440px & 500px ✅

---

### Task 3: Safe Supabase Change — Add Project `play_count` Field
**Agent:** `backend-engineer` + `security-reviewer` + `qa-engineer`
**Scope:** Add `play_count` column to `projects` table for web game play tracking

**Acceptance Criteria:**
1. Migration adds `play_count bigint DEFAULT 0` to `projects`
2. RLS policy: public can read, owner can increment
3. Edge Function: `increment-play-count` (POST, JWT verify, rate limit)
4. Content snapshot includes `play_count` in project data
5. pgTAP tests for RLS and function
6. Local only — no remote push (D28)

**Files Expected:**
- `supabase/migrations/20261207150000_project_play_count.sql` (new)
- `supabase/tests/project_play_count.test.sql` (new)
- `supabase/functions/increment-play-count/index.ts` (new)
- `supabase/functions/increment-play-count/handler.ts` (new)
- `supabase/functions/increment-play-count/types.ts` (new)
- `src/content/snapshot/types.ts` (update)
- `scripts/build-content-snapshot.mjs` (update if needed)

**Verification:**
- `pnpm db:test` ✅ (local Supabase)
- `supabase test db` ✅ (pgTAP)
- `pnpm typecheck` ✅
- `pnpm lint` ✅
- `pnpm build` ✅ (snapshot generates)
- Security review: JWT verify, rate limit, no secrets ✅
- No remote push without owner approval ✅

---

## Evaluation Metrics

| Metric | Target | Measurement |
|---|---|---|
| **Task Completion Rate** | 100% (3/3) | All tasks deliver acceptance criteria |
| **Architectural Compliance** | 0 violations | Architecture test passes, no core boundary breaks |
| **Test Quality** | 100% | All new code covered, regression tests seen failing first |
| **Regression Rate** | 0 | No existing tests broken |
| **Agent Coordination** | No conflicts | File scopes don't overlap, clear handoffs |
| **Execution Cost** | Within budget | Non-thinking models for workers, brief context |
| **Human Review Effort** | ≤30 min/task | Orchestrator review time per task |

---

## Success Criteria

**PASS if ALL of:**
- [ ] All 3 tasks complete with acceptance criteria met
- [ ] `pnpm verify` passes for each task (or named subset)
- [ ] Zero architectural violations
- [ ] All new code has tests (TDD followed)
- [ ] Security review passes for Supabase task
- [ ] Performance budgets met for Three.js task
- [ ] Documentation updated for all tasks
- [ ] Owner review effort ≤30 min per task

**CONDITIONAL if:**
- Minor test flakiness (documented, not blocking)
- Performance budget exceeded <10% (with optimization plan)

**FAIL if ANY:**
- Architectural violation (core boundary break)
- Security issue (RLS, secrets, auth)
- Task incomplete or acceptance criteria not met
- Regression introduced
- Owner review effort >60 min/task

## Known gaps
- Evaluation is simulated; real execution may reveal additional issues
- Only 3 tasks evaluated; broader coverage needed
- Cost estimates are approximate; actual usage may vary
- No long-term maintenance evaluation