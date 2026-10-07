# Worker report — long18_github_io-shk.14

Status: pass

```
STATUS: pass
BEAD: long18_github_io-shk.14
FILES:
src/admin/admin-story.css
src/admin/admin-editor.css
src/admin/story/**
docs/features/admin/port-gap.md
COMMANDS:
pnpm exec eslint --max-warnings 0 src/admin/story
pnpm exec tsc --noEmit
ADMIN_BASE=http://localhost:5174 node scripts/admin-fidelity-shots.mjs story-site-text story-stage-content
node scripts/check-docs.mjs
METRICS:
- fidelity: pass (story-site-text, story-stage-content)
- typecheck: pass
- lint: pass
- unit: skipped (tests/admin/story/ not present in tree)
NOTES:
- Site text: no New key or delete; Port intro; VI missing uses dashed badge; filled uses live check badge; accent validation blocks save.
- Stage content: read-only previews for profile, shipped picks, stack chips, explore; only Timeline is editable with Years column.
- Story stage-card CSS moved to admin-story.css via import from admin-editor.css.
ASK: none
```

## Known gaps

- VI column filled state uses a check badge, not the translated string (Port sample rows are all missing VI).
- Timeline rows show a grip but drag reorder is not wired (Port uses native sortable tbody).