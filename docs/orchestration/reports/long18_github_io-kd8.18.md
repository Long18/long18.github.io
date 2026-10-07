# Worker report — long18_github_io-kd8.18

Status: fail (unverified: tsc and eslint could not run in this session)

BEAD: long18_github_io-kd8.18

## Files

- Styles: `src/admin/admin-surfaces.css` (rewritten), `src/admin/admin-tables.css` and `src/admin/admin-editor.css` (new), `src/admin/admin-shell.css`, `src/admin/admin-signin.css`. These are Port's `prototypes/admin/admin.css`, scoped under `.admin-root`.
- Shell: `admin-layout.tsx`, `admin-top-bar.tsx`, `sign-in-page.tsx`, `admin-text.ts`.
- Kit: `kit/resource-table.tsx`, `kit/resource-table-pager.tsx`, `kit/resource-table-state.ts`, `kit/list-detail-layout.tsx`, `kit/section-route-tabs.tsx`. `hooks/use-is-mobile-admin.ts` is deleted.
- Overview: `overview/overview-content-view.tsx`, `overview-counts-view.tsx`, `coming-soon-view.tsx`, `publish-site-view.tsx`.
- Projects, categories, story, about and the editor: changed files under `src/admin/projects/`, `src/admin/story/`, `src/admin/about/`, `src/admin/sections/` and `src/admin/media/`. `git status src/admin` lists them.

## Commands

- Ran: `grep` and `wc -l` checks. Every file under `src/admin` is 200 lines or fewer. Icons pass only `size`.
- Not run: `pnpm exec tsc --noEmit` and `pnpm exec eslint --max-warnings 0 src/admin`. Every request to run them was denied.

## Metrics

- typecheck: not run
- lint: not run
- unit: not run
- verify: skipped (the brief says not to run it)

## Notes

- Primary actions are the yellow `btn btn--primary` on paper and ink. Projects, categories, story, about and the overview have a Publish site button that calls the existing `usePublishSite`. Publish was not clicked.
- The local sign-in button is kept as a secondary `.btn` under the primary button.
- `ResourceTable` now renders Port's full card: a title, search and toolbar, a `table cards`, and the pager. `TableColumn` has new `render` and `className` fields. `ListDetailLayout` renders `.md` and `.md__detail` with a close icon.
- The about, editor and story workers wrote local Port-class copies of `Field`, `I18nTextInput` and similar inputs instead of editing the shared versions in `kit/`. Those `kit/` inputs still use Tailwind.

## Known gaps

- Type check and lint were never run. Expect unused imports, the `supabaseClient!` non-null assertion in `projects/publish-site-button.tsx`, and click handlers on table rows (`tr`) to need fixes.
- Nothing was walked in a browser at 1440 or 500.
- Behaviour change: Stage 4 rows in Story lost inline slot, table and record editing and the per-row Save, to match Port. Rows can only be reordered, removed or added. `saveStageContentRow` is no longer called.
- Behaviour change: in the project editor, Published moved to the preview aside. The props `publishedDisabled`, `publishHint`, `publishAside`, `onDiscard` and `onDelete` were removed from the panel props.
- Port information that is not shown, because the screens do not load the data:
  - Project covers: every row shows the "Coming soon" thumbnail.
  - Featured order numbers.
  - Coming-soon counts per project.
  - The editor's cover, back link, live preview and downloads table.
  - Story stages 0, 1, 2, 3 and 5 show only their source badge and an Edit link. They do not show the profile line, featured picks, skill chips or category chips.
  - Avatar and résumé uploads, and skill icon previews.
- Drag handles are visual only. Ordering still uses up and down buttons.
- `projects/project-columns.ts` only re-exports `projects/project-table-columns.tsx`.
