# Projects

Status: In progress (Explore map with list switch in Stage 5)

Works index layouts and per-project pages with media viewer.

## 1. Scope

Plain pages list and describe each project. Stage 5 Explore defaults to the illustrated map (pan, zoom, marker pick, map-anchored quick-look card). A **List** switch (`aria-pressed`) reveals the category filter, grid or deck, and list quick-look card for keyboard users.

## 2. Source folders

| Area | Path |
|---|---|
| Explore panels | `src/panels/explore/` |
| Plain index and project pages | `src/plain/projects-index-page.tsx`, `src/plain/project-page.tsx` |
| Shared helpers | `src/plain/project-links.tsx`, `src/plain/project-years.ts` |

## 3. Explore (Stage 5)

- Data comes from the build-time content snapshot (published projects and categories only).
- Category chips mirror the spec (All, then one chip per published category that has projects).
- Map (default): `explore-map-*` engine modules plus `ExploreMapUi` (pad, hover label, List/Map toggle) and `ExploreMapCard` (`embedded` `ExploreCard` beside the marker on wide viewports).
- List: `ExploreGrid` on wide viewports; `ExploreDeck` below 48rem; `ExploreCard` dialog with Close/Escape.

## Known gaps

- Plain Works toolbar (Showcase / Grid / Deck layouts) and address-persisted filters are not built in this repo yet.
- Map camera still follows the stage path; pan/zoom nudge map groups rather than replacing director camera (full Port map camera is a follow-up).
- “Open the project” hero flight from the map card is not built.
- Share action on the quick-look card (Web Share API) is not implemented.