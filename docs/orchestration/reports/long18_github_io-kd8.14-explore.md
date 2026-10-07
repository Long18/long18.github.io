# Worker report — long18_github_io-kd8.14 (explore)

Bead: long18_github_io-kd8.14
Stage: explore
Status: unverified — code path traced end to end, no check could be run in this session
Files changed: none under `src/` (this report only)

## Result

```
STATUS: fail
BEAD: long18_github_io-kd8.14
FILES: docs/orchestration/reports/long18_github_io-kd8.14-explore.md
COMMANDS: none run (vitest, vite dev, bd were denied by the session permission gate)
METRICS:
- typecheck: skipped
- lint: skipped
- unit: skipped
- verify: skipped
NOTES:
- A marker click is already wired to `/projects/<slug>/`; no source edit was needed to reach it.
- Canvas keeps role="application" and `pointer-events: auto` (`src/styles/scene.css`); no rule changed.
- `ExploreMapController.step` still returns the framing number.
- Not proven at runtime: no test or browser run was possible.
ASK: Run `pnpm exec vitest run tests/engine/stages` and a manual click on a marker in `pnpm dev` before closing.
```

## Traced click path

1. `createExploreMapStage` (`src/engine/stages/explore/explore-map-stage.ts`) binds `pointerdown` / `pointermove` on `canvas[role="application"]` and `pointerup` on `window` in `enter`.
2. On release without drag (`EXPLORE_MAP.clickDragPx`), `pickAt` tests every marker's map position projected by `screenOf` with the same `zoomHalf * framingMul` and pan that `createExploreView().driveCamera` uses for the camera, inside a 48 px square (`EXPLORE_MAP.hitPx`).
3. A hit reads `userData.id` set by `buildMarkersSubject`; ids come from `stageDataExplore` (published project ids).
4. `emitExploreOpen({ id })` → `ExploreLayer` (`src/panels/explore-layer.tsx`, mounted by `StageBody` for the `explore` view) looks the id up in `loadSnapshot(locale).projects` and calls `window.location.assign('/projects/<slug>/')`. Vite `base` is `/`, the same href the list tiles use.
5. Nothing above the canvas takes pointer events: `.layer--content`, `.content` and `.layer--hud` are `pointer-events: none`; only controls opt back in.

## Known gaps

- Unverified: no unit test, browser run or `bd` command could run here. Nothing is claimed as passing.
- No regression test exists for "click on a marker emits open". It belongs in `tests/engine/stages/` (outside this brief's edit scope): drive `createExploreMapStage` with a stub canvas and window, step a few frames, fire `pointerdown` + `pointerup` on a marker's screen point, and expect one `portfolio:explore-open` with its id.
- `mountPortScene` calls `enter` on stage change but never `teardown`, so explore's canvas `wheel` listener (which calls `preventDefault` and `stopPropagation`, with `isLive` always true) stays bound after leaving explore. Wheel scrolling over the canvas on other stages may be swallowed, and every `pointerup` emits `explore-select`. Fix needs either a leave hook in the render loop or an active-stage check in the explore stage; not done here.
- The hit test uses `window.innerWidth/innerHeight`, while the camera aspect comes from the canvas client size. These match while the canvas fills a non-scrolling page; a classic scrollbar would shift hits by half its width (still inside the 24 px half hitbox).
- Drag panning converts pixels with `framingMul = 1`, so during the 2.4 s entry framing a drag moves the map slightly slower than the pointer.
