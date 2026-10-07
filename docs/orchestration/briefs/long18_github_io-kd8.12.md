# Worker brief — long18_github_io-kd8.12

Status: Draft

## Contract

- Do only this bead. Do not commit, push, or run `bd close`.
- You may edit `src/hud/hud-loader.tsx`, `src/hud/hud-gate.tsx`, `src/engine/stages/press-start/**`, and the CSS those files already import.
- Do not edit `src/hud/hud-sound.tsx`, `src/hud/hud-dock.tsx`, `src/styles/hud-top.css`, `src/engine/stages/player/**`, or `src/plain/**`.
- Do not download or copy assets from why.zero.university or dontlookup.app. Use the licensed hand model already in this repo.

## Goal

The running site skips a visible opening loader and does not show a hand drawing the gate circle. Match Port `prototypes/layers/20-hud` and the press-start prototype. The hand draws the circle; it does not replace the stage-1 hands.

## Check

Run the unit test nearest the files you change. Do not run `pnpm verify`.

## Known gaps

- Stage 1 hands are a different bead.
