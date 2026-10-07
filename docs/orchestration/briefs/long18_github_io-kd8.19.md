# Worker brief — long18_github_io-kd8.19

Status: Draft

## Contract

- Do only this bead. Do not commit, push, or run `bd close`.
- You may edit `src/plain/project/**`, `src/plain/project-page.tsx`, and `src/styles/project-page/**`.
- Do not edit `src/plain/works/**`, `src/admin/**`, `src/engine/**`, or `src/content/**`.
- Read `/Users/long18/Desktop/Projects/Port/prototypes/plain/plain.js` sections named drift, arrival, and next project. The rail, carousel, viewer, and play button already exist. Add the motion those sections describe.
- Icons stay named imports from `runeicons-react`. Every file stays at or under 200 lines.

## Goal

Project detail still lacks Port's transitions: gallery drift, the arrival motion, and the next-project cover flight. Add them.

## Check

`pnpm exec vitest run tests/plain`. Do not run `pnpm verify`.

## Known gaps

- No current project has an embed or a carousel.
