# Worker brief — long18_github_io-kab.28

Status: Draft

## Worker contract

- Do only the bead task named. Do not expand scope.
- Do not rethink architecture; follow `docs/foundation/architecture.md` and `CLAUDE.md`.
- Do not use thinking/reasoning mode. Execute → test → report.
- Report in exact STATUS/METRICS shape from `docs/orchestration/orchestrator-brief.md`.
- If blocked, stop and return ASK. Do not invent policy.
- Time limits: no single command runs longer than 10 minutes, and a whole task longer than 30 minutes. Do not download browsers, SDKs or other large binaries (`playwright install` included); use what is installed. If a command hits its limit, kill it, report `STATUS: fail` with the command and its last output, and ASK.
- Do not commit or push. Do not add packages unless the brief says so.
- Claim with `bd update <id> --claim`; close with `bd close <id>` only when acceptance passes.
- Other workers run in parallel: touch ONLY the files listed under "Owns".
- Other workers run at the same time (kab.25: `src/engine/stages/press-start/**`; kab.26: `src/engine/stages/player/**`; kab.27: `src/engine/stages/shipped/**`; kab.29: `src/engine/stages/timeline/**`, `src/engine/stages/explore/**`). Touch only what you own. If `pnpm verify` fails only in files you do not own, wait 60 s, rerun once, then report naming them.
- Run `pnpm verify` with a watchdog: `perl -e 'alarm 600; exec @ARGV' pnpm verify`. Lint fails on any warning.
- Specs are in `/Users/long18/Desktop/Projects/Port` (read-only). This repo re-implements them clean and structured: one public thing per file, files under 200 lines, no hardcoded user-facing text, `src/engine/core/**` imports nothing outside core.
- Icons: reuse the app's existing icon (`public/favicon.ico`) if one is ever needed; never draw new ones.
- No new packages. Assets are licensed and in the repo (D24, `docs/assets/manifest.md`). Load them only through `ctx.assets.model(id)` / `ctx.assets.texture(id)` (`src/engine/stages/stage-context.ts`, ids in `src/engine/assets/asset-urls.ts`) inside `build`, awaited; register every material/geometry/texture you create with `ctx.tracker` (cloned models: traverse and track their materials/geometries).
- Keep the primitive subject as the fallback when `ctx.assets` is absent (tests) or a load fails; beats and config stay as they are unless the spec numbers need the real model's scale.
- Spec and numbers: the stage's `/Users/long18/Desktop/Projects/Port/docs/features/stages/*.md` §3 and prototype subject in `/Users/long18/Desktop/Projects/Port/prototypes/layers/10-scene/subjects/` and `README.md` §2–§3 (how the prototype placed, scaled, tinted and keyed each asset: knitted/clay materials on the hand, green-screen keyed art already transparent, cloud atlas brightness as alpha, parallax planes sized to the view each frame).
- Files stay under 200 lines; one subject per file.

## Bead

`long18_github_io-kab.28` — Stage 3 uses the tunnel art, forge pieces and skill data

## Goal

Use these assets: texture `s3-tunnel`, model `hexagon` for the forge (Port D41: pick the building pieces by name).
1. In `subjects/`, add the asset-backed subject next to the primitive one (e.g. `hand-model-subject.ts`), same `pose(...)` interface so the view does not change its beats.
2. The view's `build` picks the asset subject when `ctx.assets` exists, else the primitive.
3. Materials follow the prototype's look in the token palette (D27); no new lights (the director has a placeholder rig).
- Also in `src/engine/stages/stage-data.ts`: pass each skill's `icon` field (if the schema has one) into the coin data so `skill-icons.ts` can use the slug before the name map.
4. List what still differs from the prototype in NOTES.

## Tests

Tests with a fake `ctx.assets` returning small three objects/textures: the asset subject is used when assets exist; primitive used when absent or when a load rejects; everything created is released by `tracker.release()`. `pnpm verify` passes.

## Owns

`src/engine/stages/stack/**`, `src/engine/stages/stage-data.ts`, matching tests under `tests/engine/stages/`.

## Report path

`/private/tmp/claude-502/-Users-long18-Desktop-Projects-long18-github-io/467ff289-5818-487b-8e06-b68f2fbffe61/scratchpad/long18_github_io-kab.28.txt` — only there, not under docs/.

## Known gaps

- None recorded yet.
