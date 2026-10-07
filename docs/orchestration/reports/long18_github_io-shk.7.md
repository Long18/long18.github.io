# Worker report — long18_github_io-shk.7

Status: fail

```
STATUS: fail
BEAD: long18_github_io-shk.7
FILES: scripts/seed-local-visitors.mjs, package.json, docs/operations/local-supabase.md
COMMANDS: pnpm db:seed-visitors (×2); pnpm db:test; ADMIN_BASE=http://localhost:5174 node scripts/admin-fidelity-shots.mjs insights-journeys game-players
METRICS:
- fidelity: fail (insights-journeys ok; game-players @500 spill=72)
- typecheck: skipped (no src changes)
- lint: skipped (no src changes)
- unit: skipped (no tests in brief)
NOTES:
- Local-only guard on API_URL host; 11 Port players with fixed UUIDs, xp_award sums match xp_total
- 90 tracking sessions / 450 events over ~30 days; project page_path from live slugs; sources/campaigns from Port insights
- Second seed run is a no-op (ON CONFLICT / existing auth users)
- tracking_rls test 4: before have=269 want=1; after have=719 want=1 (owner SELECT sees seeded rows)
- game-players overflow is layout in src/admin (parallel workers); did not touch src/
ASK: none
```

## Known gaps

- Eleven players mirror Port (not twelve); add a twelfth only if product wants parity with “~12” wording.
- `tracking_rls` test 4 needs isolation from non-fixture rows or a dedicated DB for `pnpm db:test` to go green with seed data present.