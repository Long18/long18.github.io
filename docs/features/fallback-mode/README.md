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
| Ink look: plain, works and project pages use `.ink-card`, `.ink-pill` and `.ink-photo` (the duotone filter is prerendered with each page) | Built |
| Game numbers (`src/plain/plain-stats.tsx`): years, shipped and skills on the about page, labels from the stage copy | Built |

## Known gaps

- Dedicated `plain.*` SEO title/description keys are not in i18n; prerender derives them from snapshot fields and existing plain headings.