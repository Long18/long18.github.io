# Worker brief — long18_github_io-shk.11

Status: Draft

Read [admin-port-contract.md](admin-port-contract.md) first.

## Goal

The project editor is its own page, as Port `/Users/long18/Desktop/Projects/Port/prototypes/admin/project-editor.html` and Port `docs/features/admin/project-editor.md`. Today it opens inside the list's detail card and its panels overlap.

## What to change

- Route `/admin/projects/:id` (and `/admin/projects/new` if New project needs it) in `src/admin/admin-app.tsx`; the list's row and title link navigate there; "← Projects" returns with the list's search params kept.
- Header as Port `.editor` head: cover thumb, "← Projects", title, meta line "01 / 26 · Game · featured first on Stage 2 · edited since the last build" (only the parts that apply), then Published switch, Save (disabled until dirty), Publish site.
- Tabs Basics · Card · Page as Port's `.seg`, a red dot on a tab with a failing check (`publish-checks.ts`).
- Left column: the existing Basics, Card and Page panels, restyled to Port's cards (Hero card, numbered section cards with ⋮⋮ and ✕, block rows with kind badge, "Add block:" chips). Keep all current data behaviour: `project-form-save-hook.ts`, media save, slug guard, publish failures.
- Right column: leave a placeholder card with the preview `.seg` (Page, Showcase, Grid, Deck) and "Draft · EN"; the preview itself is shk.12.
- Below 64rem (Port "A narrow window") the editor stacks.

## Files you own

`src/admin/projects/project-form*`, `project-highlights-input.tsx`, `project-media-labels.ts`, `publish-checks.ts`, `src/admin/sections/**`, `src/admin/admin-editor.css`, `src/admin/admin-app.tsx` (the editor route only), new files under `src/admin/projects/editor/`.

## Check

Screen: `project-editor` (the script opens the first row; with the new route, update its `openRow` for `project` if needed). Existing tests for the project form must still pass: `pnpm exec vitest run tests/admin` (or wherever `grep -rl project-form tests src` finds them).

## Known gaps

- None yet.
