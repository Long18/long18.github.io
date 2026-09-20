# Projects

Status: In progress (Explore list UI in Stage 5 panels)

Works index layouts and per-project pages with media viewer.

## 1. Scope

Plain pages list and describe each project. Stage 5 Explore mounts a category filter, a keyboard-navigable project grid on wide viewports, a swipeable deck below 48rem, and a quick-look dialog that links to the matching plain project page.

## 2. Source folders

| Area | Path |
|---|---|
| Explore panels | `src/panels/explore/` |
| Plain index and project pages | `src/plain/projects-index-page.tsx`, `src/plain/project-page.tsx` |
| Shared helpers | `src/plain/project-links.tsx`, `src/plain/project-years.ts` |

## 3. Explore (Stage 5)

- Data comes from the build-time content snapshot (published projects and categories only).
- Category chips mirror the spec (All, then one chip per published category that has projects).
- Wide: `ExploreGrid` — arrow keys move focus, Enter opens the quick-look card.
- Narrow (`max-width: 48rem`): `ExploreDeck` — previous/next controls and pointer swipe; one project visible.
- `ExploreCard` — dialog with title, years, role, summary, links (`ProjectLinks`), and a link to the plain project page; Close and Escape return focus to the opening tile.

## Known gaps

- Plain Works toolbar (Showcase / Grid / Deck layouts) and address-persisted filters are not built in this repo yet.
- Explore 3D map markers and the map-anchored card from the Port prototype are owned by engine stages, not these panels.
- Share action on the quick-look card (Web Share API) is not implemented.