# Projects

Status: In progress (plain Works index and project page follow the Port prototypes: toolbar, three layouts, facts, numbered sections, collage, row and columns galleries)

Works index layouts and per-project pages with media viewer.

## 1. Scope

Plain pages list and describe each project. Stage 5 Explore defaults to the illustrated map (pan, zoom, marker pick, map-anchored quick-look card). A **List** switch (`aria-pressed`) reveals the category filter, grid or deck, and list quick-look card for keyboard users.

## 2. Source folders

| Area | Path |
|---|---|
| Explore panels | `src/panels/explore/` |
| Plain index and project pages | `src/plain/projects-index-page.tsx`, `src/plain/project-page.tsx`, `src/plain/project/**` |
| Shared helpers | `src/plain/project-links.tsx`, `src/plain/project-years.ts` |
| Project page styles | `src/styles/project-page.css`, `src/styles/project-page/**` |
| Works styles | `src/styles/works.css`, `src/styles/works-layouts.css`, `src/styles/works-deck.css` |

## 3. Explore (Stage 5)

- Data comes from the build-time content snapshot (published projects and categories only).
- Category chips mirror the spec (All, then one chip per published category that has projects).
- Map (default): `explore-map-*` engine modules plus `ExploreMapUi` (pad, hover label, List/Map toggle) and `ExploreMapCard` (`embedded` `ExploreCard` beside the marker on wide viewports).
- List: `ExploreGrid` on wide viewports; `ExploreDeck` below 48rem; `ExploreCard` dialog with Close/Escape.

## Plain project page

- Path: `src/plain/project-page.tsx` composes parts under `src/plain/project/`.
- Back links restore works index query (`?layout=&cat=`) via `works-query.ts`.
- Facts panel: fixed label order from i18n; optional fields use Coming soon; non-applicable rows omitted.
- Blocks: `text`, `cards`, `stats`, and `quote` render their copy. `media` and `gallery` render images and video. An embed shows a poster until Play. Galleries use the Port collage, row and columns. There is no sideways carousel.
- The edge rail (`ProjectRail`) has one dash per section and marks the one in view; at the bottom of the page it marks the last section, above the first it marks none (`railCurrentAt`). Pointing at it or tabbing into it shows every section's number and title beside the dashes. Each dash is a 32 × 32 px target; the hidden titles are positioned outside it so they never cover content. Between 769 px and 86rem the page gutter widens to 3rem so the rail sits clear of the content; on phones the rail is hidden. A figure opens a media viewer. Loop clips play near the screen and can be paused.
- No sections: one **The story** section with Coming soon.
- Styles: `src/styles/project-page.css` imports `src/styles/project-page/**`.
- Arrival motion fades sections in as they enter. The next-project cover flies to the new hero inside a View Transition (`useNextFlight`, the same `project-cover` path as the list); this page's own hero gives up the name first.

## Plain Works index

- Path: `src/plain/projects-index-page.tsx` with layouts under `src/plain/works/`.
- Toolbar: category chips with counts, layout switch (Showcase, Grid, Deck) via query params (`?layout=grid&cat=web&deck=1`).
- Default pre-render is Showcase. In the app, filters and layouts switch in place and update the query. Each control is still a link.
- Deck is one stack. Prev, Next, arrow keys, and a swipe step the top card. Flip turns it over. A category change returns to the first card.
- Grid: the picture opens a quick-look sheet with the project's facts and link. Escape, the close button, and the backdrop dismiss it.
- Styles: `src/styles/works.css` imports the layout sheets.

## Admin (Page tab)

- Sections and every block kind are editable in `/admin` (`src/admin/sections/**`); **media**, **gallery** and **embed** blocks use the shared media field (`src/admin/media/**`).

- Opening a project from any plain page (the list in every layout, About, ...) is a router navigation inside a View Transition: `useProjectFlight` (`src/plain/use-project-flight.ts`, mounted in `PlainScreen`) catches clicks on `/projects/<slug>/` links, takes the picture of the card the link sits in (`closest('article, li')` then `.frame`), names it `project-cover` through `usePageNavigate` and scrolls the new page to the top inside the transition. Before this, the list's link did not contain the picture, so `page-swap.ts` found no cover and only the page slide played. Modifier clicks and new-tab links stay normal. The list also names the card under the pointer in a `CursorChip` (`data-title` on each card) and opens each card's picture like a mask when it scrolls into view (`useWorksReveal`).

## Known gaps

- The pre-built `/projects/` page ignores `?cat=` and `?layout=` until JavaScript runs.
- A gallery is a sequence of moments, as on the Port project pages. Two or three images are a collage, four a row, five or six columns. A longer run cycles collage, one wide drifting image, row, columns, one wide drifting image, and ends on whatever fits the rest. A stored `carousel` arrangement is laid out the same way, and the admin no longer offers it. `auto` speed follows that arrangement. A landscape picture (hero, gallery or lone figure) gets a frame of its own shape, held between 4:3 and 21:9, so it is not cropped (`figureShape` in `src/plain/project/media-steps.ts`). Only a landscape picture bleeds to both screen edges. A lone tall screenshot stands centred at its own shape, at most 72% of the screen high. In a gallery a tall screenshot keeps the gallery frame, as in Port. On phones the collage is staggered without overlap so no caption is covered. Do not let `.frame`'s `max-width: 100%` reach `.bleed`: the bleed then stops at the right gutter.
- Do not run the next-project flight as a hand-made overlay: the old one (a cloned cover growing by `left/top/width/height` over 900 ms under a fading veil, then `flushSync` rendering the whole next page, then a scroll jump and a 600 ms veil lift) stuttered at the swap. The next project now goes through `usePageNavigate`: the transition callback renders the page, scrolls to the top and waits for the new hero picture (`heroReady` in `src/app/hero-ready.ts`, 1.5 s at most), so the cover lands on a drawn hero. Two elements named `project-cover` skip the transition, hence the hero's name is set to `none` before it starts. The next project reuses this page's DOM, so both names must be taken off inside the transition callback (`runTransition` clears the cover's name, `usePageNavigate` clears the hero's inline `none`) or the new state holds two `project-cover` elements, or none on the hero, and the cover cross-fades instead of flying.
- Do not build `WorksItem.tags` as `[category, engine]` without `worksTags`: a project whose category and engine are both "Web" rendered two spans with the key `Web` and React warned on every list render.
- Project-page button labels still live in `src/plain/project/client-labels.ts`.
- Grid tilt and hover video preview are not built. Works labels for the sheet and deck still live outside `src/i18n/messages.ts`.
- Works labels live in `src/plain/works/works-labels.ts` and still need to move to `src/i18n/messages.ts`.
- Map camera still follows the stage path; pan/zoom nudge map groups rather than replacing director camera (full Port map camera is a follow-up).
- The map card's thumbnail flies to the project hero: `emitExploreOpen` carries the `.explore-map__thumb` element (`explore-map-events.ts`), `ExploreLayer` passes it to `usePageNavigate`, and `runTransition` names it `project-cover` for the View Transition. Not yet checked by eye or in an e2e run; a card without a cover image falls back to the paper slide.
- Share action on the quick-look card (Web Share API) is not implemented.