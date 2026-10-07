# Worker brief — long18_github_io-kd8.22

Status: Draft

## Contract

- Do only this bead. Do not commit, push, or run `bd close`.
- You may edit backdrop subjects under `src/engine/stages/player/subjects/backdrop-subject.ts`, `src/engine/stages/stack/**` backdrop files, `src/engine/stages/timeline/**` backdrop files, `src/engine/stages/explore/**` backdrop files, and `src/engine/render/scene-director-backdrop.ts`.
- Do not edit `src/engine/stages/press-start/**`, `src/engine/stages/shipped/**`, `src/engine/render/passes/**`, `src/admin/**`, or `src/plain/**`.
- Port's decision D27 takes type and palette from dontlookup.app and nothing else. The stages currently look like separate pictures. Give them one paper field in the light tone and one ink field in the dark tone, using the colours already in the palette (`#f4f3ef` paper, `#14140f` ink). Do not download dontlookup.app assets and do not copy its illustrations.
- Every file stays at or under 200 lines.

## Goal

Stage backgrounds read as one paper-and-ink world instead of unrelated plates.

## Check

`pnpm exec eslint --max-warnings 0 src/engine/stages/player src/engine/stages/stack src/engine/stages/timeline src/engine/stages/explore src/engine/render/scene-director-backdrop.ts`. Do not run `pnpm verify`.

## Known gaps

- Press-start and shipped backdrops are owned by other beads.
