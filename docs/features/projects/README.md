# Projects

Status: In progress (plain Works index and project page follow the Port prototypes: toolbar, four layouts, facts, numbered sections, collage, row and columns galleries)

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
| Works styles | `src/styles/works.css`, `src/styles/works-layouts.css`, `src/styles/works-deck.css`, `src/styles/card-floor.css`, `card-face.css`, `card-floor-open.css`, `card-fold.css` (the shared card floor) |

## 3. Explore (Stage 5)

- Data comes from the build-time content snapshot (published projects and categories only).
- Category chips mirror the spec (All, then one chip per published category that has projects).
- Cards (default, D40): the card floor from `src/components/cards/` (`explore-cards.tsx`, `explore-card-items.ts`), newest project first, in the map's inked frame. A **Map / Cards** pill beside List (`explore-mode.ts`, `use-explore-mode.ts`) switches to the map; the world set stops drawing the town while cards show. "Open the project" emits `onExploreOpen` with the opened card's picture, so the panel runs the same `project-cover` flight as the map's marker card.
- Map: `explore-map-*` engine modules plus `ExploreMapUi` (pad, hover label, List/Map toggle) and `ExploreMapCard` (`embedded` `ExploreCard` beside the marker on wide viewports).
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
- Toolbar: category chips with counts, layout switch (Showcase, Grid, Deck, Cards) via query params (`?layout=grid&cat=web&deck=1`).
- Default pre-render is Showcase. In the app, filters and layouts switch in place and update the query. Each control is still a link.
- Deck is one stack. Prev, Next, arrow keys, and a swipe step the top card. Flip turns it over. A category change returns to the first card.
- Cards (D39): the plain version of the Explorer's card floor (D40). `CardFloor` and its parts live in `src/components/cards/` (shared; geometry and the pure maths in `floor-math.ts`, tested); `src/plain/works/works-floor.tsx` feeds it the Works items. Drag, a sideways swipe or the arrow keys pan with inertia (`use-floor-pan.ts`; a vertical scroll still scrolls the page). Only the cells around the view are in the DOM; moving the middle cell is the only React state, the rest is a transform on the floor. A card carries a rank (position in the list, A to K) and a suit (category order). Before the page is interactive, and without JavaScript, the layout is a plain list of project links. Picking a card opens a modal dialog: the card flies to the middle and stands up to face you, with the Deck's controls (previous, next, flip, open, close; arrow keys step, Escape closes). "Open" is an ordinary project link, so `useProjectFlight` takes the card's picture (`data-cover`) as `project-cover` and flies it to the project's hero, the same as Next project.
- Cards, folded pictures: a still taller than about 5:11 folds. `foldPanels` (aspect 0.55 or wider = no fold; otherwise round(5/7 / ratio) clamped to 2 or 3) splits it into that many panels, each its own slice of the picture; the opened card unfolds like a leaflet (`fold.tsx`), and the details side re-folds it.
- Grid: the picture opens a quick-look sheet with the project's facts and link. Escape, the close button, and the backdrop dismiss it.
- Styles: `src/styles/works.css` imports the layout sheets.

## Game player (D54)

- A project with `links.play` (for example `/Games/ToiletTapTap/index.html`) leads its intro links with **Play in the browser** (`a[data-play]`). Without JavaScript it is a plain link to the game page.
- `GamePlayer` (`src/plain/project/game-player.tsx`) catches the click and opens a modal dialog. `flyGame` (`game-flight.ts`) hands the View Transition name `game-stage` from the hero to the frame, so the hero grows into the player; closing shrinks it back and removes the iframe, which unloads the game.
- The iframe loads the game page with `?embed=1&lang=<locale>`. The page (`public/Games/shell.js`) fits the canvas at the game's own ratio and posts `progress`, `ready`, `error` and `close` (Esc inside the game) to the parent; `readGameEvent` (`game-events.ts`) reads them. The player draws the loader's field with a counter and a hairline bar, then fades the game in.
- Opened on its own (the archive's links), a game page draws the same loader itself.
- Downloads are kept on the device (D55): `build-cache.js` stores the data, framework and code files in Cache Storage and passes blob URLs to Unity. The download fills 90% of the bar and Unity's start-up the rest. A second visit sends only a HEAD per file and refetches a file whose `Last-Modified` changed.
- Labels live in `src/plain/project/client-labels.ts`; styles in `src/styles/project-page/game.css`.
- Admin: **Play URL** in the project form's links row. **Downloads** on Basics edits store figures and previews the Stage 2 line (not raw JSON).

## Admin (Page tab)

- **Where each image is edited:** Cover (list/card only) on the **Card** tab; Hero and every in-page picture on the **Page** tab (Hero card, then Section → **Media** / **Gallery** blocks).
- **Caption vs Alt** on each media field (`mediaText` in `src/admin/media/media-text.ts`): **Caption** is the line under the figure on `/projects/<slug>`; **Alt** is accessibility only and is not drawn under the image. The media viewer still falls back to Alt when Caption is empty (`MediaFrame` `data-caption` / View label).
- **Legacy Alt-only rows:** block media that had English Alt and an empty Caption used to show Alt under the figure. `backfillProjectMediaCaption` copies Alt into Caption for those rows (snapshot resolve, admin block/gallery load). Migration `20261210130000_project_media_caption_backfill.sql` writes the same into Postgres (local until the owner approves a remote apply, D28). Do not fall back to Alt in `ProjectFigure` again — that made Alt look like page copy.
- Sections and every block kind are editable in `/admin` (`src/admin/sections/**`); **media**, **gallery** and **embed** blocks use the shared media field (`src/admin/media/**`).
- A closed media or gallery block shows up to three thumbs beside the count (`BlockMediaThumbs`, paths from `blockMediaThumbSrcs`). The text summary still comes from `blockSummary` in `src/admin/sections/block-summary.ts` (body start, media count, or card/stat rows). Do not count only `items` for a block's summary: media and gallery blocks keep their pictures in `project_media`, so every such block read "Empty block" and every text block "0 rows" while prod showed them.
- Do not seed a gallery with drafts when it has one saved image: the saved row was dropped from the form and Save deleted it. `galleryInitialItems` (`src/admin/sections/gallery-initial-items.ts`) keeps every saved row and pads with drafts to two.
- Gallery and block media fields use the compact media layout (`layout="compact"`) so a saved picture shows as a thumb; the default layout only showed the drop zone and the path as text, so Screens galleries looked empty. Cover uses the same compact layout as Hero (`labelled` keeps the Cover field label).
- Plain pages: `ProjectFigure` draws a `figcaption` only when Caption is set. Do not fall back to Alt under the image — that made Alt look like editable page copy. The skip link (`.plain__skip`) stays clipped until `:focus-visible`, then a paper/ink pill (`--shadow-hard`, `--z-overlay`).

- Opening a project from any plain page (the list in every layout, About, ...) is a router navigation inside a View Transition: `useProjectFlight` (`src/plain/use-project-flight.ts`, mounted in `PlainScreen`) catches clicks on `/projects/<slug>/` links, takes the picture of the card the link sits in (`closest('article, li')` then `.frame`), names it `project-cover` through `usePageNavigate` and scrolls the new page to the top inside the transition. Before this, the list's link did not contain the picture, so `page-swap.ts` found no cover and only the page slide played. Modifier clicks and new-tab links stay normal. The list also names the card under the pointer in a `CursorChip` (`data-title` on each card) and opens each card's picture like a mask when it scrolls into view (`useWorksReveal`).
- Do not intercept same-document project hashes in `useProjectFlight` (`isSameDocumentNav`): Top (`#main`) and section chips share the open project's pathname, so `preventDefault` plus `usePageNavigate` skipped `scrollTo` whenever the href had a `#` and the page stayed put.

## Known gaps

- Do not rely on the dialog's own Esc while a game plays: focus is inside the iframe, so the key never reaches the parent and the player stayed open. The game page forwards Esc as a `close` message, which dispatches the dialog's `cancel`.
- Do not link a game page by its folder (`/Games/<name>/`) in `links.play`: the Vite dev server answers a folder with the app, not the folder's `index.html`. Use `/Games/<name>/index.html`.
- Do not count on Unity's own data cache for these builds: Storage hides `ETag` from scripts (CORS), so its revalidation logs "Refused to get unsafe header ETag" and stores nothing; `build-cache.js` compares `Last-Modified` instead.
- Files Unity loads at runtime (Pino Racing's `StreamingAssets` bundles, about 14 MB) are not in Cache Storage; they rely on the browser's HTTP cache.
- The Works and Explore cards do not mark which projects can be played; only the project page shows Play.
- Phones run the Unity builds at 1x pixel ratio; the older builds were made for desktop and may run slowly there.

- Cards: only a still picture folds; a video or GIF cover stays one panel. The floor takes drags, so on a touch screen a swipe that starts on it pans the floor and does not scroll the page (the toolbar above and the hint below do scroll). The image-heavy first paint loads about 30 covers at once (`eager`, because lazy loading never reports a 3D card as visible).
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