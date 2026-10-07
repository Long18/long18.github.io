# Worker brief — long18_github_io-kd8.16

Status: Draft

## Contract

- Do only this bead. Do not commit, push, or run `bd close`.
- You may edit `src/plain/projects-index-page.tsx`, `src/plain/works/**` except `works-labels.ts`, `src/styles/works-layouts.css`, `src/styles/works-deck.css`, and a new test `tests/plain/works-client.test.tsx`.
- Do not edit `src/plain/project/**`, `src/plain/project-page.tsx`, `src/styles/project-page/**`, `src/i18n/**`, `src/engine/**`, `src/admin/**`, or `src/content/**`.
- Read `/Users/long18/Desktop/Projects/Port/prototypes/plain/works.js` from the sheet and the deck. Match that behavior with the snapshot. Do not invent project facts.
- Icons are named imports from `runeicons-react`. No text glyphs for controls.
- Every new file stays at or under 200 lines.

## Goal

The works index still lacks the Port client features: the quick-look sheet, and the deck that stacks one card, flips, and steps with the keyboard. Add them. Filters and the three layouts already switch in place; keep that.

## Check

`pnpm exec vitest run tests/plain/works-client.test.tsx tests/plain/projects-pages.test.tsx`. Do not run `pnpm verify`.

## Known gaps

- A no-JS pre-render of every filter is still a separate bead.
- Deck flip does not include the next-project flight.
