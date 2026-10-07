# Worker brief — long18_github_io-shk.10

Status: Draft

Read [admin-port-contract.md](admin-port-contract.md) first.

## Goal

Projects list and Categories match Port `/Users/long18/Desktop/Projects/Port/prototypes/admin/projects.html` (both tabs).

## Gaps to close

- Columns as Port: # (saved order, two digits), Cover (thumb or the "Coming soon" poster), Project (underlined link, opens the editor), Category, Year (start year only), Featured (`★ n`, n = Stage 2 order; empty otherwise), Status badge, Coming soon count badge or "—". Sort marks on #, Project, Category, Year (kit, shk.6).
- Card head: "Projects", search "Search projects", chips "All N / Game N / …".
- Reorder button opens the kit's Reorder mode for this paged list.
- Categories tab: list label, slug, published projects count, published; detail beside the list per Port; a category with projects cannot be deleted (button disabled with Port's wording).
- Intro line and actions row exactly as Port.

## Files you own

`src/admin/projects/projects-*.tsx`, `project-columns.ts`, `project-table-columns.tsx`, `categor*`, `section-tabs-view.tsx`, `panel-toolbar.tsx`, `projects-text.ts`, new `src/admin/admin-projects.css`.

## Check

Screens: `projects projects-categories`.

## Known gaps

- The editor itself is shk.11.
