# Fallback mode

Status: Draft (plain about, projects, project, and versions pages prerender in both locales)

Plain accessible HTML for no-WebGL, reduced motion, crawlers, and opt-in.

## Implementation status

| Piece | State |
|---|---|
| Page list (`src/plain/plain-page-list.ts`) | Built — about, projects, project, versions, English and Vietnamese |
| Render (`src/plain/plain-document.tsx`, `src/plain/plain-page-render.ts`) | Built |
| Prerender (`scripts/prerender.mjs`, `scripts/check-prerender.mjs`) | Built |
| Dev route (`src/app/site-route.tsx`) | Built — those paths render the plain page; `/` stays the experience |

## 1. Scope

Settled during the milestone that builds this feature. Until then, follow `docs/foundation/architecture.md` and `docs/decisions.md`.

## 2. Source folders (planned)

Listed in `docs/foundation/project-structure.md`.

## 4. Inside the experience

| Piece | State |
|---|---|
| Focusable canvas (`role="application"`, keyboard poke and turn) + sr-only stage alternative | Built |
| `aria-live` stage change announcer | Built |
| One-time plain offer (`portfolio.plainOffer`) | Built |
| Stage → plain route map on content stages | Built |
| Ink look: plain, works and project pages use `.ink-card`, `.ink-pill` and `.ink-photo` (images keep their colours in the ink frame) | Built |
| Game numbers (`src/plain/plain-stats.tsx`): years, shipped and skills on the about page, labels from the stage copy | Built |
| Page changes (`src/app/page-transition.ts`, `use-page-navigate.ts`, `page-swap.ts`, `src/styles/page-transitions.css`): View Transitions between the experience, plain pages and projects; the cover named `project-cover` flies to `.project__hero`; reduced motion is instant, no support means a fade. Rule: do not name two elements `project-cover` in one page, the transition is skipped (`page-swap.ts` clears the hero's name first) | Built |

## Known gaps

- Cross-document transitions (full page loads between plain pages) animate only in browsers with `@view-transition` support (Chrome and Edge); elsewhere the new page fades in. The experience's own sign and shipped-shelf covers are not DOM, so those routes use the curtain wipe, not the cover flight.
- Dedicated `plain.*` SEO title/description keys are not in i18n; prerender derives them from snapshot fields and existing plain headings.