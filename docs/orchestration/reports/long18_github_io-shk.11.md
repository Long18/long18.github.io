# Worker report — long18_github_io-shk.11

Status: pass

```
STATUS: pass
BEAD: long18_github_io-shk.11
FILES: src/admin/admin-app.tsx, src/admin/admin-editor.css, src/admin/projects/editor/*, src/admin/projects/project-form*.tsx, src/admin/projects/project-form-editing.ts, src/admin/projects/project-form-metrics-bind.ts, src/admin/projects/projects-tab.tsx, src/admin/projects/projects-list-view.tsx, src/admin/projects/project-table-columns.tsx, src/admin/projects/projects-text.ts, scripts/admin-fidelity-shots.mjs, docs/features/admin/port-gap.md
COMMANDS: ADMIN_BASE=http://localhost:5174 node scripts/admin-fidelity-shots.mjs project-editor; pnpm exec tsc --noEmit; pnpm exec eslint --max-warnings 0 src/admin; node scripts/check-file-length.mjs; pnpm exec vitest run tests/admin
METRICS:
- fidelity: pass (project-editor)
- typecheck: pass
- lint: pass
- unit: pass (tests/admin)
NOTES:
- Editor is `/admin/projects/:id` and `/admin/projects/new`; list rows and title links navigate there; back link keeps list search params via router state.
- Header matches Port: crumb, cover, meta line, Published, Save (disabled until dirty), Publish site.
- Right column: preview mode seg + placeholder frame + Before publishing checks (iframe is shk.12).
- Fidelity script opens the editor via the first project title link.
ASK: none
```

## Known gaps

- Draft preview iframe is a dark placeholder until shk.12.
- Meta line “edited since the last build” needs Supabase `updated_at` on the project row plus a stored last-build time (same as Overview).