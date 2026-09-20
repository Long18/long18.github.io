# Worker brief — long18_github_io-kab.16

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
- Other workers run at the same time (kab.17: `src/engine/stages/stage-registry.ts`, `src/engine/render/attach-scene-runtime.ts`, `src/engine/stages/stage-data.ts`; kab.18: `src/panels/explore/**`, `src/panels/stage-panels.tsx` (explore slot only), `src/i18n/*.json`). Touch only what you own. If `pnpm verify` fails only in files you do not own, wait 60 s, rerun once, then report naming them.
- Run `pnpm verify` with a watchdog: `perl -e 'alarm 600; exec @ARGV' pnpm verify`. Lint fails on any warning.
- Specs are in `/Users/long18/Desktop/Projects/Port` (read-only). This repo re-implements them clean and structured: one public thing per file, files under 200 lines, no hardcoded user-facing text, `src/engine/core/**` imports nothing outside core.
- Icons: reuse the app's existing icon (`public/favicon.ico`) if one is ever needed; never draw new ones.
- No new packages: use `three/examples/jsm/postprocessing/*` (EffectComposer, RenderPass, ShaderPass, OutputPass) shipped inside `three`.
- The core already runs the hand-over machine (`src/engine/core/covers/**`, snapshot `handover: { cover, t, swapped }` and `gate.holdProgress`); the renderer only draws it and answers 'outgoing frame kept' through the existing `frameKept` intent.

## Bead

`long18_github_io-kab.16` — Hand-over covers and hold look in the render pass chain

## Goal

Spec: `/Users/long18/Desktop/Projects/Port/docs/features/stages/README.md` §6 (covers table, hold look), `/Users/long18/Desktop/Projects/Port/docs/features/engine/README.md` §1 (Cover kinds and swap share), §3 (render scale 0.8 during a cover; reduced motion = cut), `/Users/long18/Desktop/Projects/Port/docs/features/rendering/README.md` §2 and §6 (pass chain, grade look, covers), prototype `/Users/long18/Desktop/Projects/Port/prototypes/layers/10-scene/README.md` §4 and `vfx.js`.
1. `src/engine/render/passes/pass-chain.ts`: composer with RenderPass → grade pass → cover pass → OutputPass (tone mapping once, last). Resize with the host; disposed with the director.
2. `src/engine/render/passes/grade-pass.ts` + shader in `src/engine/render/shaders/grade.glsl.ts`: exposure, contrast, tint toward a colour at equal luminance, vignette, grain; uniforms `uTime`, `uExposure`, `uContrast`, `uTint`, `uTintColor`; eases toward the target look (0.25 s, 0.05 s during a hold) — config file.
3. Hold look: the director reads the active view's `look` getter / `holdLook` amount (Stage 2: sink to ink, contrast to ×1.9, amber tint, zoom in 8%; Stage 3: push forward, see spec) and feeds the grade; letting go runs back over 0.4 s (core already runs the hold back).
4. `src/engine/render/passes/cover-pass.ts`: paper (grade whitens to paper, swap at peak), shatter (keep the graded outgoing frame in a render target, then radial cells fall away with crack lines over the incoming scene), tunnel (white disc bloom and rings; camera flight via the director's zoom), cut (nothing). Enabled only while a cover runs. When a cover needs the outgoing frame, render into the target and call the engine's `frameKept` once.
5. Render scale: `host.setRenderScale(0.8)` while a non-cut cover runs, back to 1 after.
6. Reduced motion: every cover behaves as a cut; no grain animation.
7. Update `docs/features/rendering/README.md` status table.

## Tests

Unit tests with a fake composer/host: chain order; cover pass enabled only during a handover; render scale 0.8 during non-cut covers and restored; `frameKept` called once per shatter; grade easing reaches the target; reduced motion maps every cover to cut. `pnpm verify` passes and `perl -e 'alarm 360; exec @ARGV' pnpm test:a11y` passes.

## Owns

`src/engine/render/passes/**`, `src/engine/render/shaders/**`, `src/engine/render/scene-director*.ts`, `src/engine/render/renderer-host.ts`, `src/app.tsx` (only if the frameKept intent must be passed in), `tests/engine/render/**`, `docs/features/rendering/README.md`.

## Report path

`/private/tmp/claude-502/-Users-long18-Desktop-Projects-long18-github-io/467ff289-5818-487b-8e06-b68f2fbffe61/scratchpad/long18_github_io-kab.16.txt` — only there, not under docs/.

## Known gaps

- None recorded yet.
