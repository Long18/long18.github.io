# Worker brief — long18_github_io-kab.1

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
- Other workers run at the same time (stage contract: `src/engine/stages/**`; loading groups: `src/engine/core/loading/**`, `src/engine/assets/**`). Touch only what you own. If `pnpm verify` fails only in files you do not own, wait 60 s, rerun once, then report naming them.
- Run `pnpm verify` with a watchdog: `perl -e 'alarm 600; exec @ARGV' pnpm verify`. Lint fails on any warning.
- Specs are in `/Users/long18/Desktop/Projects/Port` (read-only). This repo re-implements them clean and structured: one public thing per file, files under 200 lines, no hardcoded user-facing text, `src/engine/core/**` imports nothing outside core.
- Icons: reuse the app's existing icon (`public/favicon.ico`) if one is ever needed; never draw new ones.
- Package approved by D4 (Port decisions): `three@0.187.0` and `@types/three` matching it, as dependencies. Nothing else.

## Bead

`long18_github_io-kab.1` — Three.js renderer host with tiers, resize and context loss

## Goal

Spec: `/Users/long18/Desktop/Projects/Port/docs/features/rendering/README.md` §1, §5 (pixel-ratio cap per tier) and `/Users/long18/Desktop/Projects/Port/docs/features/engine/README.md` §6 (context loss, hidden page).
1. `src/engine/render/renderer-host.ts`: `createRendererHost({ canvas, tier, onContextLost, onContextRestored })` → `{ renderer, resize(), setTier(tier), render(scene, camera), setRenderScale(k), dispose() }`. `WebGLRenderer` with `antialias: false`, `alpha: true` (transparent until the first scene frame), pixel ratio `min(devicePixelRatio, cap)` where cap is 2 on top tier, 1.75 middle, 1.5 low (put caps in `src/engine/render/render-config.ts`). `setRenderScale(0.8)` is what a cover uses (engine §3). Listens for `webglcontextlost` (preventDefault) / `webglcontextrestored`, removes listeners in `dispose`.
2. `src/engine/render/pixel-ratio.ts` (pure): `pixelRatioFor(device, tier, scale)`.
3. `src/app.tsx`: replace `initClearCanvas` with the host; render an empty `THREE.Scene` (background from `--color-ink`, read once) and a `PerspectiveCamera` every frame from the existing frame loop step; resize on window resize; on context lost pause rendering and show nothing new (the HUD hint for it is a later bead); dispose on unmount. If the host cannot be created, fall back to plain mode the same way `src/main.tsx` decides plain (navigate to `?plain`).
4. Delete `src/engine/render/clear-canvas.ts` and its test if any.
5. Update `docs/features/rendering/README.md` (status table: what is built) and `docs/decisions.md` only if you choose something the spec leaves open (say which in NOTES).

## Tests

`tests/engine/render/pixel-ratio.test.ts` (every tier, scale, device above/below cap); `tests/engine/render/renderer-host.test.ts` with a fake renderer factory injected (no WebGL in Node): listeners added/removed, setTier/setRenderScale call setPixelRatio, dispose releases. `pnpm verify` passes and `perl -e 'alarm 360; exec @ARGV' pnpm test:a11y` still passes.

## Owns

`package.json` (deps only), `pnpm-lock.yaml`, `src/engine/render/**`, `src/app.tsx`, `tests/engine/render/**`, `docs/features/rendering/README.md`.

## Report path

`/private/tmp/claude-502/-Users-long18-Desktop-Projects-long18-github-io/467ff289-5818-487b-8e06-b68f2fbffe61/scratchpad/long18_github_io-kab.1.txt` — only there, not under docs/.

## Known gaps

- None recorded yet.
