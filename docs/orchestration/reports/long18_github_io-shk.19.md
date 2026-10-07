# Worker report — long18_github_io-shk.19

Status: fail

```
STATUS: fail
BEAD: long18_github_io-shk.19
FILES: src/admin/kit/resource-table-sort-button.tsx, src/admin/admin-overview.css, scripts/lib/seed-visitors-rows.mjs, scripts/seed-local-visitors.mjs, src/admin/about/profile-avatar-field.tsx, src/admin/media/media-field.tsx, src/admin/media/media-field-compact.tsx, src/admin/media/media-field-playback-seg.tsx, src/admin/media/media-text.ts, src/admin/insights/journeys/journeys-tab.tsx, src/admin/projects/projects-text.ts, src/admin/projects/project-form-page-panel.tsx, src/admin/projects/project-form-media-slot.tsx, src/admin/admin-editor.css, docs/features/admin/port-gap.md
COMMANDS: pnpm db:seed-visitors; ADMIN_BASE=http://localhost:5174 node scripts/admin-fidelity-shots.mjs <screens>; pnpm exec tsc --noEmit; pnpm exec eslint (scoped + full src/admin); node scripts/check-file-length.mjs; node scripts/check-docs.mjs
METRICS:
- fidelity: fail (project-editor spill=1 @1440 and @500; other six screens pass)
- typecheck: pass
- lint: fail (react-hooks/refs in src/admin/projects/project-form.tsx — not owned by this bead; owned files pass eslint)
- unit: skipped
NOTES:
- Sort headers use text ↕/↑/↓ at label size (Port tables).
- Overview adm-subhead h2 weight 800 in admin-overview.css.
- Seed awards: Port Read/Tried per player via project_opened (10 XP) and project_try (25 XP); verified on visitor_player_stat.
- Local skill.icon slugs set for 15 rows (unity, unrealengine, cplusplus, typescript, javascript, openjdk, react, supabase, git, blender, rider, jira, notion, html5, php, github, trello, obsidian, androidstudio, xcode, lua, claude — 15 UPDATE matches in DB).
- Profile avatar preview renders inside the dropzone.
- Journeys detail title uses selected visitor name.
- Hero card uses Port media-form layout; Save stays disabled until page draft or fields diverge from saved.
ASK: none
```

## Known gaps

- `project-editor` fidelity: one element still spills a card (likely Page tab sections or preview column; not isolated to Hero).