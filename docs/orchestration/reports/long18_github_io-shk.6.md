# Worker report — long18_github_io-shk.6

Status: pass

```
STATUS: pass
BEAD: long18_github_io-shk.6
FILES:
- src/admin/kit/kit-text.ts
- src/admin/kit/resource-table.tsx
- src/admin/kit/resource-table-table.tsx
- src/admin/kit/resource-table-row.tsx
- src/admin/kit/resource-table-sort-button.tsx
- src/admin/kit/resource-table-reorder-bar.tsx
- src/admin/kit/resource-table-state.ts
- src/admin/kit/list-detail-layout.tsx
- src/admin/admin-tables.css
- tests/admin/kit/resource-table-state.test.ts
- docs/features/admin/port-gap.md
- docs/features/admin/README.md
COMMANDS:
- pnpm exec eslint --max-warnings 0 src/admin/kit
- pnpm exec vitest run tests/admin/kit/resource-table-state.test.ts
- node scripts/check-file-length.mjs
- ADMIN_BASE=http://localhost:5174 node scripts/admin-fidelity-shots.mjs about-experience projects game-rules
- node scripts/check-docs.mjs
METRICS:
- fidelity: pass (about-experience, projects, game-rules; no spill or horizontal scroll)
- typecheck: pass (src/admin/kit); repo tsc still fails on pre-existing src/plain/project/media-steps.ts
- lint: pass
- unit: pass
NOTES:
- ResourceTable: ↕/↑/↓ sort headers, pager layout, `dragReorder` + `pagedReorder`, grip column with narrow/hide rules.
- Helpers: `moveRowInOrder`, `countMovedRows`, `insertAfterDrag`, `listIsNarrowed`.
- ListDetailLayout + `.md__detail` display rules match Port; phone table rows use `data-label` captions.
- About Experience still renders an Order column (shk.13); kit API is ready via `dragReorder`.
- check-docs failed on unrelated shk.5 report stub, not this bead.
ASK: none
```

## Known gaps

- See NOTES.
