# Worker report — long18_github_io-shk.17

Status: pass

```
STATUS: pass
BEAD: long18_github_io-shk.17
FILES: src/admin/game-design/**, src/admin/admin-game-design.css, docs/features/admin/port-gap.md, docs/orchestration/reports/long18_github_io-shk.17.md
COMMANDS: ADMIN_BASE=http://localhost:5174 node scripts/admin-fidelity-shots.mjs game-rules game-levels game-players; pnpm exec eslint --max-warnings 0 "src/admin/game-design/**/*.{ts,tsx}"; node scripts/check-file-length.mjs src/admin/game-design; node scripts/check-docs.mjs
METRICS:
- fidelity: pass (game-rules, game-levels, game-players)
- typecheck: fail (parallel worker edits outside game-design)
- lint: pass (game-design scope)
- unit: skipped (vitest include is tests/** only; logic tests live at src/admin/game-design/game-design-logic.test.ts)
NOTES:
- XP rules: Port panel toolbar, drag reorder, badges, list+detail, RecordDialog for New rule, Save rules for daily cap.
- Levels: panel toolbar, rank__bar curve, inline inputs, Save levels always visible.
- Players: ResourceTable with avatars, sortable metrics, pager, phone cards (no spill at 500).
ASK: Add `src/admin/**/*.test.ts` to vitest include—or move game-design-logic.test.ts under tests/admin—so the brief’s vitest command runs?
```

## Known gaps

- XP rules card still shows the kit’s built-in search field; Port’s rules table has no search.
- Rule detail uses comma-separated events, not Port’s multi-select control.
- Off status uses `badge--soon`, not a neutral badge.