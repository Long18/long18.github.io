# Worker report — long18_github_io-shk.16

Status: pass

```
STATUS: pass
BEAD: long18_github_io-shk.16
FILES: src/admin/insights/journeys/**, src/admin/insights/health/**, src/admin/insights/insights-section.tsx, src/admin/admin-insights.css, docs/features/admin/port-gap.md, tests/admin/journeys-health-logic.test.ts, docs/orchestration/reports/long18_github_io-shk.16.md
COMMANDS: ADMIN_BASE=http://localhost:5174 node scripts/admin-fidelity-shots.mjs insights-journeys insights-health; pnpm exec eslint --max-warnings 0 src/admin/insights; pnpm exec vitest run tests/admin/journeys-health-logic.test.ts; node scripts/check-docs.mjs
METRICS:
- fidelity: pass (insights-journeys, insights-health)
- typecheck: fail (parallel workers’ projects/overview edits; insights scope is clean)
- lint: pass (src/admin/insights)
- unit: pass (tests/admin/journeys-health-logic.test.ts)
NOTES:
- Journeys: sessions table + detail via ListDetailLayout; steps from `owner_insights_session_steps`; page counts from owner `user_tracking_events` select (RPC has no pages field).
- `?visitor=` on `/admin/insights?tab=journeys` filters rows; single match auto-opens detail.
- Tracking health: summary uses allowlist minus silent for “names sent”; refused and rate-limited show — (not stored server-side).
- Stop tracking disabled for anonymous visitors with title hint matching migration comment intent.
ASK: none
```

## Known gaps

- Refused-event and rate-limited batch counts are not in `owner_insights_health` or any table; summary shows em dash placeholders.
- Session list page counts need a second query until `owner_insights_sessions` returns a pages field.
- Game Design Players “Journey” link still omits `?visitor=` (shk.17); filter works when the query param is present.