# Worker brief — long18_github_io-shk.6

Status: Draft

Read [admin-port-contract.md](admin-port-contract.md) first.

## Goal

The shared list kit behaves and looks like Port's lists, so every section gets it at once. Port: `/Users/long18/Desktop/Projects/Port/prototypes/admin/about.html?tab=experience`, `projects.html`, `game-design.html`; `admin.css` sections "Tables", "One row, one height" (pager), "List and detail", "Create dialog", "A narrow window"; `admin.js` sections "List and detail", "New record", "Drag to reorder", "Narrowing a list", "Reordering is its own mode", "Sorting by a column".

## Gaps to close

- Sortable headers show `↕` and cycle ascending, descending, off, back to page 1.
- Short lists in saved order: a `⋮⋮` drag handle column (pointer drag, keyboard ↑ ↓ on the focused handle for accessibility) instead of the "Order" column of ↑ ↓ buttons. Handles hide while a search, filter or sort narrows the list.
- Paged lists: a Reorder mode (whole list on one page, filters/search/sort/pages off, handle + ↑ ↓ per row, numbers follow the rows, "N moved", Cancel / Save order). Expose it as an option of `ResourceTable`; sections wire it later.
- Pager: "N results" left; "Rows per page" 10/25/50, "Page x of y", two square buttons right, one row height.
- `ListDetailLayout` (`.md`): nothing open until a row is chosen; from 80rem the detail card sits beside the list (Port's fixed 40%) with its record title and ✕; below 80rem it is a sheet. The chosen row is highlighted.
- Phone (<48rem): tables become cards (`.mcard` in Port's CSS) with the same fields.
- Card head: count/title left, search right, filter chips (`.seg` style) after the search, as in Port.

Keep every current prop working: sections already call these components.

## Files you own

`src/admin/kit/**` except `section-route-tabs.tsx` (shk.5 owns it), `src/admin/admin-tables.css`, `src/admin/admin-surfaces.css` (list, pager, md, dialog rules only).

## Check

Screens: `about-experience projects game-rules`. Write vitest for the sort cycle and the reorder bookkeeping (pure helpers in `resource-table-state.ts`).

## Known gaps

- None yet.
