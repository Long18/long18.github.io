# Worker brief — long18_github_io-kd8.13

Status: Draft

## Contract

- Do only this bead. Do not commit, push, or run `bd close`.
- You may edit `src/plain/**`, `src/styles/works.css`, `src/styles/project-page.css`, and `tests/plain/**`.
- Do not edit `src/content/snapshot/generated/**`, `src/engine/**`, or `src/admin/**`.
- Read `/Users/long18/Desktop/Projects/Port/prototypes/plain/projects/index.html` and `amakara.html`. Match their structure with snapshot data. Do not invent project facts.

## Goal

`/projects/` and `/projects/:slug/` still miss the Port plain-page features (filters that read in the page, media, gallery, cards, stats, quote). Bring the running pages in line with those prototypes.

## Check

`pnpm exec vitest run tests/plain`. Do not run `pnpm verify`.

## Known gaps

- Query filters on GitHub Pages still need a no-JS plan if you cannot finish it.
