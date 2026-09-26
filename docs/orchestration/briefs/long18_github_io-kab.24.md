# Worker brief — long18_github_io-kab.24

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
- Other workers run at the same time (audio: `src/engine/audio/**`; stack icons: `src/engine/stages/stack/**`, `package.json`). Touch only what you own. If `pnpm verify` fails only in files you do not own, wait 60 s, rerun once, then report naming them.
- Run `pnpm verify` with a watchdog: `perl -e 'alarm 600; exec @ARGV' pnpm verify`. Lint fails on any warning.
- Specs are in `/Users/long18/Desktop/Projects/Port` (read-only). This repo re-implements them clean and structured: one public thing per file, files under 200 lines, no hardcoded user-facing text, `src/engine/core/**` imports nothing outside core.
- Icons: reuse the app's existing icon (`public/favicon.ico`) if one is ever needed; never draw new ones.
- No new packages: `GLTFLoader` from `three/examples/jsm/loaders/GLTFLoader.js`, `TextureLoader` from `three`. Assets are already in `public/models/*.glb` and `public/art/*` (D24, `docs/assets/manifest.md`).

## Bead

`long18_github_io-kab.24` — Model and texture loading through loading groups

## Goal

Spec: `/Users/long18/Desktop/Projects/Port/docs/features/loader/README.md` §2–§4 (groups, upload discipline), `/Users/long18/Desktop/Projects/Port/docs/features/rendering/README.md` §3. Built: loading groups in `src/engine/core/loading/**`, `loadAsset(url, loading, { group, signal })` and the upload queue in `src/engine/assets/**`.
1. `src/engine/assets/asset-urls.ts`: one map of logical ids → URLs (`hand`, `knight`, `hexagon`, `s1-sky`, `s1-hills-far`, `s1-hills-near`, `s1-foreground`, `s2-backdrop`, `s2-pane-heroic-defense`, `s2-pane-ice-breaking-battle`, `s2-pane-melody-connect`, `s3-tunnel`, `clouds-atlas`, `town-map`), built from `import.meta.env.BASE_URL`.
2. `src/engine/assets/model-loader.ts`: `loadModel(id, { loading, group, signal })` → `GLTF` scene; one in-flight promise per URL (cache), progress reported to the loading group, abort supported; returns a **clone** per caller (`SkeletonUtils.clone` from three/examples when skinned) so stages can dispose their copy.
3. `src/engine/assets/texture-loader.ts`: `loadTexture(id, ...)` → `Texture` with `colorSpace = SRGBColorSpace`, cached per URL, uploaded via the upload queue (`renderer.initTexture` when given a renderer) before first use.
4. `src/engine/stages/stage-context.ts` is shared: add optional `assets?: { model(id): Promise<Object3D>; texture(id): Promise<Texture> }` bound to the stage's loading group; the scene director creates it per stage (edit `src/engine/render/scene-director.ts` only where the context is built; keep it ≤ 200 lines by putting the factory in `src/engine/render/stage-assets.ts`).
5. Update `docs/features/loader/README.md`.

## Tests

Tests with injected fake loaders: one fetch per URL across two callers; clones are distinct objects; abort rejects and leaves the group failed; progress reaches the group; texture colour space is sRGB. `pnpm verify` passes.

## Owns

`src/engine/assets/asset-urls.ts`, `model-loader.ts`, `texture-loader.ts`, `src/engine/stages/stage-context.ts`, `src/engine/render/stage-assets.ts`, `src/engine/render/scene-director.ts` (context creation only), `tests/engine/assets/**`, `docs/features/loader/README.md`.

## Report path

`/private/tmp/claude-502/-Users-long18-Desktop-Projects-long18-github-io/467ff289-5818-487b-8e06-b68f2fbffe61/scratchpad/long18_github_io-kab.24.txt` — only there, not under docs/.

## Known gaps

- None recorded yet.
