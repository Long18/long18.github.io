# Worker brief — long18_github_io-u6b.1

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
- Other workers run at the same time (u6b.2: `src/engine/render/materials/**`, `src/engine/render/placeholder-lights.ts`, `src/engine/render/scene-director.ts` (environment install only); u6b.3: `src/engine/render/vfx/**`; u6b.4: `src/hud/**` icon markup, `src/panels/**` close/prev/next buttons, `src/plain/mode/choose-mode.ts`, `index.html`, `public/v1.0`, `public/v2.0`, `public/archive/**`, `src/plain/versions-page.tsx`, `package.json`; u6b.5: `src/engine/stages/explore/**`, `src/panels/explore/**`, `src/i18n/*.json` (explore keys)). Touch only what you own. If `pnpm verify` fails only in files you do not own, wait 60 s, rerun once, then report naming them.
- Run `pnpm verify` with a watchdog: `perl -e 'alarm 600; exec @ARGV' pnpm verify`. Lint fails on any warning.
- Specs are in `/Users/long18/Desktop/Projects/Port` (read-only). This repo re-implements them clean and structured: one public thing per file, files under 200 lines, no hardcoded user-facing text, `src/engine/core/**` imports nothing outside core.
- Icons: reuse the app's existing icon (`public/favicon.ico`) if one is ever needed; never draw new ones.
- **Port, do not reinvent.** The prototype is tuned and approved; read its code and carry its structure, numbers, shaders and timings into clean TypeScript modules under the v4 architecture (one public thing per file, ≤ 200 lines, config objects with a `low` tier block, nothing allocated per frame, everything disposable). Where v4 already has a module for the job, extend it instead of adding a parallel one.
- `src/engine/core/**` stays pure; render code reads the snapshot only.
- No new packages: everything from `three/examples/jsm/postprocessing/*`.

## Bead

`long18_github_io-u6b.1` — Pass chain from the prototype: depth of field, frost, front scene, bloom, MSAA, full grade

## Goal

Source: `/Users/long18/Desktop/Projects/Port/prototypes/layers/10-scene/scene.js` (the composer, passes and grade, roughly lines 230–520) and `/Users/long18/Desktop/Projects/Port/prototypes/layers/10-scene/README.md` §1, §3–§4; spec `/Users/long18/Desktop/Projects/Port/docs/features/rendering/README.md` §2, §6, `/Users/long18/Desktop/Projects/Port/docs/decisions.md` D38, D43.
v4 today (`src/engine/render/passes/pass-chain.ts`): Render → grade → cover → Output.
1. Chain as the prototype: 4× multisampled HalfFloat target; scene → depth of field (Bokeh, focus 6, aperture 0.0015; off on the low tier) → frost pass (for Stage 0, D43; enabled only when a stage asks) → front scene (objects marked front render after the frost) → bloom (threshold 2, emissive only) → tone mapping once → grade → cover → output.
2. Grade uniforms as the prototype: exposure, contrast, saturation, tint at equal luminance, ring ripple, god rays from a point that may be off screen, grain, vignette, `zoom` that magnifies backdrops; the look eases 0.25 s (0.05 s during a hold). Expose a typed `GradeLook` object stages write through the existing look path.
3. Passes disabled when they have nothing to draw; a late pass warmed with one hidden render before its first visible frame.
4. Update `docs/features/rendering/README.md` status table.

## Tests

Unit tests with a fake renderer/composer: chain order per tier (no DoF on low); frost and front scene only when requested; grade uniform names and easing; warm-up called once. `pnpm verify` passes; `perl -e 'alarm 420; exec @ARGV' pnpm test:a11y` passes (it runs the e2e smoke too).

## Owns

`src/engine/render/passes/**`, `src/engine/render/shaders/**`, `src/engine/render/grade-config.ts`, matching tests, `docs/features/rendering/README.md`.

## Report path

`/private/tmp/claude-502/-Users-long18-Desktop-Projects-long18-github-io/467ff289-5818-487b-8e06-b68f2fbffe61/scratchpad/long18_github_io-u6b.1.txt` — only there, not under docs/.

## Known gaps

- None recorded yet.
