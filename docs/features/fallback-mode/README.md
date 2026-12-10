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
| Ink look: works and project pages use `.ink-card`, `.ink-pill` and `.ink-photo` (images keep their colours in the ink frame) | Built |
| Dark scene look (D53, D85): About (`src/plain/about/`: `AboutPage`, `SkillOrbit`, `QuestLog`, `period.ts`, `level.ts`), Earlier versions (`versions-page.tsx`, `versions/version-preview.tsx`) and Your progress (`me-page.tsx`) under the experience's HUD (`plain-hud.tsx`); Bayer dither field (`public/assets/plain/field-dither.png`, `bayer8.png`) and hard glass in `zero-page.css`, `zero-page-ink.css`, `zero-page-hud.css`, `about-page.css`, `skill-orbit.css`, `quest-log.css`, `versions.css`, `version-browser.css`. The dock's Résumé goes to `/about/#resume` while the profile has no `resume_url` | Built |
| Shipped shelf on About (`src/plain/about/shipped-shelf.tsx`, `shipped-shelf.css`): the shipped stage's featured projects as fanned foil cards with their covers, linking to their pages; headline, subtitle, card summaries and the all-projects link come from the shipped stage copy (admin Story). It replaced the number tiles (years and skills already show in the level and the orbit); phone and birthday are chips under the lead | Built |
| Page changes (`src/app/page-transition.ts`, `use-page-navigate.ts`, `page-swap.ts`, `src/styles/page-transitions.css`): View Transitions between the experience, plain pages and projects; the cover named `project-cover` flies to `.project__hero`; reduced motion is instant, no support means a fade. Rule: do not name two elements `project-cover` in one page, the transition is skipped (`page-swap.ts` clears the hero's name first) | Built |

## Known gaps

- Do not hardcode About's words or projects: they come from the profile, skills, experience, projects and stage copy rows the admin edits; only interface labels live in `src/i18n/messages.ts`.
- Two looks on the plain pages (D53): Works and the project pages are still ink, About and Earlier versions are the dark scene. Do not restyle one ink class globally to get the scene look: the Works and project pages change with it.
- Earlier versions' giant numerals use the scene serif (Fraunces, Zero's beat look in `versions.css`); do not put Poppins/Inter on the numeral — those lineage faces stay on the summary only and are not self-hosted.
- Do not read `html[data-scene]` for the dark plain pages: prerendered HTML carries no scene flag, so `.hud.plain-hud` sets its dark glass roles itself.
- Do not use `Link` from the router inside `PlainHud` or `DockView`'s default: prerender renders without a router and throws.
- Do not let `body` scroll on the dark plain pages (`plain.css` sets `overflow` on html and body): the version ruler stops sticking and every scroll-driven effect measures the wrong scroller.
- Do not point a version window at the archive folder alone (`/archive/v1/`): the dev server answers it with the experience, so every window showed the gate; the frame loads `index.html` by name.
- Do not wait for the coins to be stable in a browser test: they never stop turning; move the pointer to their box (hover pauses the rings).
- The windows load v1 to v3 in full (lazily); on a slow phone that is three sites at once. Not measured.
- Checked with the Supabase content in headless Chrome at 1280, 1440 and 390 px and in a recorded walkthrough; not checked by the owner on a device, nor in Safari or Firefox (no scroll-driven animations there: the ruler stays plain links and the line shows full).

- Cross-document transitions (full page loads between plain pages) animate only in browsers with `@view-transition` support (Chrome and Edge); elsewhere the new page fades in. The experience's own sign and shipped-shelf covers are not DOM, so those routes use the curtain wipe, not the cover flight.
- Dedicated `plain.*` SEO title/description keys are not in i18n; prerender derives them from snapshot fields and existing plain headings.