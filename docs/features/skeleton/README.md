# Skeleton loading

Status: Built (unit tests pass; the owner has not checked the admin screens in a browser yet)

Placeholders for every view that waits on data, and a canvas cell dissolve while media files load. Decisions D65 and D87 in `docs/decisions.md`.

## 1. What shows while loading

| Waiting on | Placeholder | Code |
|---|---|---|
| Admin route chunk (`/admin/*` downloading) | Decorative page: a bar, a title and a plot block, no text | `src/app/admin-route-skeleton.tsx` |
| Owner session check | Stat row with its label | `src/admin/admin-app.tsx` |
| Overview | Stat row and a five-row table | `src/admin/overview/overview-content-view.tsx` |
| Visitors (Overview) | Chart card | `src/admin/overview/visitors/visitors-view.tsx` |
| Resource lists, Projects and Categories tables, Game Design levels and players | Table | `src/admin/kit/skeleton-table.tsx` |
| Project and category editors, About tabs, Game Design XP rules, page rows | Form card | `src/admin/kit/skeleton-form.tsx` |
| Project preview | Chart card | `src/admin/kit/skeleton-chart.tsx` |
| Insights: Traffic, Health, Journeys tabs, funnel, retention, live log, visitor story, steps | Stat row, chart card or table | `src/admin/insights/**` |
| Public and admin images and videos (file bytes) | Canvas 2D pixel dissolve from the centre (four variants) | `MediaLoadReveal` in `src/components/media-load-reveal/` |

Public pages render from the build-time snapshot and do not wait on a content request, so they show no data skeleton. Media files still use `MediaLoadReveal` until the image or video is ready. The experience's own counter loader (`loader` feature) is separate and stays as it is.

## 2. Building blocks

- `src/components/ui/skeleton.tsx`: one decorative block, `aria-hidden`, class `skeleton`.
- `src/components/ui/skeleton-region.tsx`: a `role="status"` wrapper with `aria-busy="true"` and a visually hidden label taken from content.
- `src/admin/kit/skeleton-table.tsx`, `skeleton-form.tsx`, `skeleton-stats.tsx`, `skeleton-chart.tsx`: the admin shapes. Each takes an optional `label`. Pass one when it is the only loading region on screen; leave it out when a parent region already announces the load, so screen readers do not hear it twice.
- `src/styles/skeleton.css`: colours and spacing from tokens only. The sweep stops under `prefers-reduced-motion`, leaving static blocks.
- `src/components/media-load-reveal/media-load-reveal.tsx` and `pixel-dissolve.ts`: wrap one `img` or `video`; waiting noise, then a cell dissolve sampled from the loaded frame. Variant from `hash(seed)`; seed is the media id when known, else the src. `src/styles/media-load-reveal.css` positions the overlay. Concurrent dissolves are capped; reduced motion skips the canvas. `media-reveal-off.ts` exports `MediaRevealOff`; the project page wraps its hero in it, so the hero renders its media plainly (same `crossOrigin`).

## 3. Rules

- Do not leave a view blank or with only a grey sentence while its first response is pending. Show the shape of the content it will become.
- A refresh that keeps the previous data on screen keeps its text note (`board-note`) and does not swap in a skeleton; the old content is still useful.
- The label text comes from the feature's own text module (`projectsText.loading`, `insightsText.loading` and so on). No loading copy is typed into a component.
- Do not put admin copy in the public bundle: the lazy-route fallback has no text for that reason.
- Wrap every concrete image or video that fetches bytes with `MediaLoadReveal`. Skip icons, iframes and empty "Coming soon" posters.
- Do not dissolve media that a shared-element flight lands on (the project hero): the flown picture lands, then pixel noise covers it and redraws it a second time. Wrap such media in `MediaRevealOff`.

## 4. Verification

`tests/components/skeleton.test.tsx` checks the status region and its label, that blocks carry no text, the row and column counts of the table, and that the markup has no colour literal. `tests/components/media-load-reveal.test.tsx` checks hash stability, variant pick, distance fields, cell sizing, the dissolve concurrency cap, and that `MediaRevealOff` renders the media without the overlay. Visual checks at 1440 px and 500 px are not yet done.

## Known gaps

- The lazy-route fallback is decorative only, so a screen reader hears nothing while the admin chunk downloads.
- Not checked in a browser: the admin screens at 1440 px and 500 px with the sweep running, and the media dissolve on public and admin surfaces.
