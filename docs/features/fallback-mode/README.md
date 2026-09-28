# Fallback mode

Status: In progress

Plain accessible HTML for no-WebGL, reduced motion, crawlers, and opt-in.

## Implementation status

| Piece | State |
|---|---|
| D22 route map (`src/plain/routes.ts`) | Built |
| Plain pages (`src/plain/*`) | Built |
| Pre-render script (D22) (`scripts/prerender.mjs`, `src/plain/plain-page-render.ts`) | Built |
| Home mode selection (`src/plain/mode/`, `src/main.tsx`) | Built — no WebGL or reduced motion wins over a stored experience choice |
| Prerender verify (`scripts/check-prerender.mjs`) | Built |
| Experience plain offer (`src/hud/a11y/hud-plain-offer.tsx`) | Built |
| Stage → plain mapping on stages (`src/content/stages.ts` `plainRoute`) | Built |
| Canvas text alternative (`src/hud/a11y/hud-stage-alternative.tsx`) | Built |
| `@axe-core/playwright` over pre-rendered HTML (D23, `tests/e2e/plain-a11y.spec.ts`) | Built |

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

## Known gaps

- Dedicated `plain.*` SEO title/description keys are not in i18n; prerender derives them from snapshot fields and existing plain headings.