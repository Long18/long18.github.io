# Worker brief — long18_github_io-kd8.14

Status: Draft

## Contract

- Do only the stage folder named in your prompt. Do not commit, push, or run `bd close`.
- Do not edit `src/engine/render/passes/**`, `src/engine/render/scene-director.ts`, `src/app/**`, `src/plain/**`, or `docs/features/stages/README.md`.
- Do not download or copy assets from why.zero.university or dontlookup.app.
- Do not mount the generated full-frame plates (`s1-sky`, `s1-hills-*`, `s2-backdrop`, `s3-tunnel`). Real project images on panes, and the explore town map, stay.

## Goal

Match that one stage to Port's layer-10 subject:

- player: fix the two hands using `models/godot-xr-hand.glb` and Port `player.js` pose. Do not parent them off screen.
- shipped: panes show the owner's published project images from the content snapshot, not the three generated pane jpgs.
- stack: the skill icons are too large and blurry. Size them like Port `stack.js`. Prefer the existing geometric chips over a blown-up texture.
- timeline: the active year highlights while scroll moves through the stage. Read Port `path.js`.
- explore: clicking a marker opens `/projects/<slug>/`. The map stays filled.

## Check

The nearest unit test for that stage. Do not run `pnpm verify`.

## Known gaps

- Phone LV 02–05 is still open.
