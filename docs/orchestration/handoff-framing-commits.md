# Handoff: framing fidelity tree commits

Status: Draft

Plans how to turn the uncommitted framing pass into linear commits. `pnpm verify` is green on the full tree (2026-11-23). Beads: epic `long18_github_io-581`, slices `581.2`–`581.6`, owner gate `581.1`.

## Left out

| Path | Reason |
|---|---|
| `.mcp.json` | Local MCP config; not product |
| `.claude/launch.json` | Local launcher; not product |
| `evidence/fidelity/**` | Gitignored screenshots |

## Commit order

Run `node scripts/check-commits.mjs` after the batch. Owner runs `581.1` only when all worker slices are committed.

### 1. `feat(camera): frame subjects from the DOM slot and radius` — bead `581.2`

- `src/engine/camera/framing.ts`, `subject-radius.ts`, `subject-slot-config.ts`
- `src/engine/render/scene-director.ts`, `scene-director-camera.ts`, `scene-director-camera-blend.ts`, `scene-director-frame-subject.ts`, `scene-director-subject-frame.ts`, `scene-director-subject-radius.ts`, `subject-frame-read.ts`, `subject-touch-visual.ts`
- `src/engine/input/attach-input.ts`, `scroll-input-constants.ts`
- `src/engine/stages/stage-context.ts`, `stage-view.ts`
- `src/panels/subject-outline-slot.tsx`, `src/styles/subject-slot.css`
- `tests/engine/camera/framing-subject*.ts`, `tests/engine/render/scene-director-subject*.ts`, `tests/engine/render/subject-*-director.test.ts`, `tests/engine/input/scroll-input-constants.test.ts`, `tests/panels/subject-outline-slot.test.tsx`
- `docs/features/camera/README.md`, `docs/features/rendering/README.md`, `docs/features/engine/README.md`

### 2. `feat(stages): tune press start and player hand framing` — bead `581.3`

- `src/engine/assets/asset-urls.ts`, `model-loader.ts`
- `src/engine/stages/press-start/**` (including `hand-placement.ts`, hand subjects, scrub, view)
- `src/engine/stages/player/**` (including `player-hand-placement.ts`, hand curl rig, backdrop subjects)
- Related tests under `tests/engine/stages/press-start/`, `tests/engine/stages/player/`, `tests/engine/assets/`
- `tests/helpers/stack-subject-slot-frame.ts` if only used by later slices, defer to slice 4

### 3. `feat(stages): match shipped and stack backdrop layout to Port` — bead `581.4`

- `src/engine/stages/shipped/**` (config, motion, view, backdrop layout, panes)
- `src/engine/stages/stack/**` (config, views, workshop, tunnel, coin, code sheets, fit-assembly, clear-root)
- `tests/engine/stages/shipped/**`, `tests/engine/stages/stack/**`
- `docs/features/stages/README.md`

### 4. `feat(stages): timeline clouds and explore map chips` — bead `581.5`

- `src/engine/stages/timeline/**`
- `src/engine/stages/explore/**`
- `src/panels/explore/**`, `src/panels/stage-panel-slots.tsx`, `stage-panels.tsx`
- `src/styles/base.css`, `explore-panel.css`, `explore-panel-list.css`, `stage-panels.css`
- `tests/engine/stages/timeline/**`, `tests/engine/stages/explore/**`, `tests/panels/**`
- `tests/engine/stages/in-frame.test.ts`

### 5. `docs(operations): document fidelity shot pairs` — bead `581.6`

- `scripts/fidelity-shots.mjs`, `scripts/fidelity-explore-prepare.mjs`
- `docs/operations/fidelity.md`, `docs/operations/README.md`
- `docs/orchestration/handoff-framing-commits.md`, `docs/orchestration/README.md`
- `docs/orchestration/briefs/long18_github_io-kab.19.{10,11,12,14,15,16}.md`, `docs/orchestration/briefs/README.md`
- `docs/README.md`, `docs/assets/README.md`, `manifest.md`, `pipeline.md`
- `.gitignore` (only if it records `evidence/fidelity/`)

## Owner gate (`581.1`)

1. Confirm five slice commits on `main` (or the handoff branch), each passing `pnpm verify` when checked out alone is not required if the final tree passes.
2. Push when ready (125 commits ahead of `origin/main` today — rebase or push per owner policy).
3. Close epic `581` and bead `581.1`.

## Known gaps

- Slice boundaries are logical, not independent builds; verify runs on the merged tree only until commits land.
- M5 epic stays open until `ahu.4` (device perf) and `ahu.5` (subject shaders) complete.