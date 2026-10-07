# Worker brief — long18_github_io-kd8.17

Status: Draft

## Contract

- Do only this bead. Do not commit, push, or run `bd close`.
- You may edit `src/plain/project-page.tsx`, `src/plain/project/**`, `src/styles/project-page/**`, and a new test `tests/plain/project-client.test.tsx`.
- Do not edit `src/plain/works/**`, `src/plain/projects-index-page.tsx`, `src/styles/works-layouts.css`, `src/styles/works-deck.css`, `src/i18n/**`, `src/engine/**`, `src/admin/**`, or `src/content/**`.
- Read `/Users/long18/Desktop/Projects/Port/prototypes/plain/plain.js` sections named rail, movers, embed, carousel, and media viewer. Match that behavior with the snapshot. Do not invent project facts.
- Play and pause controls use named imports from `runeicons-react`, not the text glyphs in the prototype.
- Every new file stays at or under 200 lines. Split a stylesheet that would pass 200 lines.

## Goal

The project page still lacks the Port client features: the rail highlights the section in view, loop media can play and pause, an embed shows a poster until pressed, the carousel has buttons and a count, and a figure opens a media viewer. Add them. The page already renders the snapshot blocks.

## Check

`pnpm exec vitest run tests/plain/project-client.test.tsx tests/plain/projects-pages.test.tsx`. Do not run `pnpm verify`.

## Known gaps

- The next-project cover flight is out of this bead.
