# Worker brief — long18_github_io-kd8.20

Status: Draft

## Contract

- Do only this bead. Do not commit, push, or run `bd close`.
- You may edit `src/engine/stages/shipped/**` only.
- Do not edit passes, press-start, player, plain, or admin.
- Read `/Users/long18/Desktop/Projects/Port/prototypes/layers/10-scene/subjects/game.js`. Port draws 7 front panes and 9 back panes, each with its own depth and screen position. Our `pane-subject.ts` forces the first three onto `z = 1.2 + i * 0.5`, so they pile up. Remove that pile. Spread them the way `game.js` does.
- Use every published project cover from the snapshot, repeating only after the list runs out. A pane with no cover stays a solid glass pane.
- Do not download images. Do not copy dontlookup.app art.

## Goal

Stage 2 shows many project pictures spread through the view, not one clump.

## Check

`pnpm exec vitest run tests/engine` and `pnpm exec eslint --max-warnings 0 src/engine/stages/shipped`. Do not run `pnpm verify`.

## Known gaps

- Projects with no cover file stay solid.
