# Worker brief — long18_github_io-kd8.23

Status: Draft

## Contract

- Do only this bead. Do not commit, push, or run `bd close`.
- You may edit `src/content/snapshot/generated/en.json` and `vi.json` only. Those files are gitignored.
- Do not edit `src/engine/**`, `src/plain/**`, `src/admin/**`, or `public/archive/**`.
- Compare image paths in `/Users/long18/Desktop/Projects/Port/prototypes/plain/projects/` and `/Users/long18/Desktop/Projects/Port/prototypes/layers/10-scene/subjects/game.js` with files that already exist under `public/` in this repo. Where a published project has no cover and a file for that project already exists, set the cover path to that file. Do not invent a path. Do not download images. Do not copy dontlookup.app art.
- Quote nothing that is not already a file on disk. List every path you set and the file you matched.

## Goal

Project covers in the local snapshot point at real images that are already in the repo.

## Check

`node -e` that both JSON files parse. Do not run `pnpm verify`. Do not run any supabase command.

## Known gaps

- The generated snapshot is gitignored and a later snapshot build overwrites it.
