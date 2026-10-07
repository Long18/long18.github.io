# Worker report — long18_github_io-shk.15

Status: pass

```
STATUS: pass
BEAD: long18_github_io-shk.15
FILES: src/admin/insights/**, src/admin/admin-insights.css, src/admin/admin-app.tsx (insights route), docs/features/admin/port-gap.md, tests/admin/insights-logic.test.ts, docs/orchestration/reports/long18_github_io-shk.15.md
COMMANDS: ADMIN_BASE=http://localhost:5174 node scripts/admin-fidelity-shots.mjs insights-traffic; pnpm exec eslint --max-warnings 0 src/admin/insights src/admin/admin-app.tsx; pnpm exec vitest run tests/admin/insights-logic.test.ts; node scripts/check-file-length.mjs; node scripts/check-docs.mjs
METRICS:
- fidelity: pass (insights-traffic)
- typecheck: fail (unrelated errors in parallel workers’ about/overview/story/game-design edits)
- lint: pass (insights scope)
- unit: pass (tests/admin/insights-logic.test.ts)
NOTES:
- Traffic tab uses `owner_insights_traffic` with Port-matching filters, metrics, and breakdown sub-tabs.
- Journeys and Tracking health are placeholder panels for shk.16.
- Sign-ups by campaign and shares by entry point cards render empty until RPC adds those ranks.
ASK: Should `owner_insights_traffic` gain `signups_by_campaign` and `shares_by_entry` ranks in a follow-up migration?
```

## Known gaps

- RPC does not yet return sign-ups by campaign or shares by entry point; UI shows Port card titles with empty rank lists.
- Parallel `pnpm exec tsc --noEmit` fails on files outside this bead’s scope.