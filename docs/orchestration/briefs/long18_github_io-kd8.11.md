# Worker brief — long18_github_io-kd8.11

Status: Done

## Contract

- Do only this bead. Do not commit or push.
- Do not copy anything from https://www.dontlookup.app/ (no images, fonts, words, or screenshots). Port decision D27 already took the palette and type; illustrations are forbidden. Read `/Users/long18/Desktop/Projects/Port/docs/research/design-reference/technical.md` section 8 and `/Users/long18/Desktop/Projects/Port/docs/design/design-contract.md` section 4, then stop reading research.
- Do not edit `src/app/boot-app.tsx`, `src/engine/render/passes/pass-chain-build.ts`, `src/plain/**`, `src/admin/**`, or `public/art/**`. Leave `samples: 0` alone.
- Do not delete art subject modules. Stop the stage views from calling them.

## Goal

Stages currently prefer generated paintings (`art/s1-*.jpg`, `s2-backdrop`, pane jpgs, `s3-tunnel`, clouds atlas). Those plates are what looks like AI art. Each of those views already has a geometric or paper builder used when the texture throws. Call that builder directly.

## Build

- In each stage view under `src/engine/stages/**` that tries `build*Art*` or `assets.texture` for a painted plate, call the existing non-art subject instead (`buildShippedBackdropSubject`, `buildPaneSubject`, the tunnel geometric backdrop, and the same pattern on player and timeline).
- Keep licensed models: `hand`, `knight`, `hexagon`.
- Keep the explore town map (`town-map`). Do not restyle it.
- One short paragraph in `docs/features/rendering/README.md`: painted plates are not mounted; paper and ink subjects are. Name the decision D27. Do not claim the town map changed.

## Check

`pnpm exec vitest run tests/engine/stages` if that folder exists, otherwise the nearest stage test. Do not run `pnpm verify`.

## Known gaps

- The explore town map stays a painted plate. Phone LV 02–05 was out of scope.
