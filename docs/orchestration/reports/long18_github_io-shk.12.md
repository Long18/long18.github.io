# Worker report — long18_github_io-shk.12

Status: pass

```
STATUS: pass
BEAD: long18_github_io-shk.12
FILES: src/admin/projects/editor/preview/*, src/admin/projects/editor/project-editor-preview.tsx, src/admin/admin-editor.css, src/admin/projects/project-form.tsx, src/admin/projects/project-form-view.tsx, tests/admin/projects/draft-page-props.test.ts, docs/features/admin/port-gap.md
COMMANDS: ADMIN_BASE=http://localhost:5174 node scripts/admin-fidelity-shots.mjs project-editor; pnpm exec tsc --noEmit; pnpm exec eslint --max-warnings 0 src/admin/projects/editor/preview src/admin/projects/editor/project-editor-preview.tsx src/admin/projects/project-form.tsx src/admin/projects/project-form-view.tsx; node scripts/check-file-length.mjs; pnpm exec vitest run tests/admin/projects/draft-page-props.test.ts; node scripts/check-docs.mjs
METRICS:
- fidelity: pass (project-editor)
- typecheck: pass
- lint: pass
- unit: pass (tests/admin/projects/draft-page-props.test.ts)
NOTES:
- Preview builds a snapshot from the unsaved row and page draft, renders `PlainDocument` in a scrollable frame (not an iframe).
- Page, Showcase, Grid, and Deck modes; language cycles via the Draft·EN/VI control (Port draws static EN only).
- Wired preview draft state through `project-form.tsx` / `project-form-view.tsx` (needed refs + dirty); hook lives under preview/.
- Plain project topbar full-bleed rule is scoped off inside the preview frame so fidelity spill stays 0.
ASK: none
```

## Known gaps

- Preview uses in-admin plain render, not Port’s iframe of a static HTML page; reduced-motion switch in preview is not drawn (Port gap §8).
- Unpublished projects appear as published only inside the preview snapshot so Works index and project page can render.
- `/admin/projects/new` still omits `previewDraft` wiring; preview pane is for the editor route only until create form passes the hook.