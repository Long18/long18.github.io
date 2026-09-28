# Worker brief — long18_github_io-u6b.3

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
- Other workers run at the same time (u6b.1: `src/engine/render/passes/**`, `src/engine/render/shaders/**`, `src/engine/render/grade-config.ts`; u6b.2: `src/engine/render/materials/**`, `src/engine/render/placeholder-lights.ts`, `src/engine/render/scene-director.ts` (environment install only); u6b.4: `src/hud/**` icon markup, `src/panels/**` close/prev/next buttons, `src/plain/mode/choose-mode.ts`, `index.html`, `public/v1.0`, `public/v2.0`, `public/archive/**`, `src/plain/versions-page.tsx`, `package.json`; u6b.5: `src/engine/stages/explore/**`, `src/panels/explore/**`, `src/i18n/*.json` (explore keys)). Touch only what you own. If `pnpm verify` fails only in files you do not own, wait 60 s, rerun once, then report naming them.
- Run `pnpm verify` with a watchdog: `perl -e 'alarm 600; exec @ARGV' pnpm verify`. Lint fails on any warning.
- Specs are in `/Users/long18/Desktop/Projects/Port` (read-only). This repo re-implements them clean and structured: one public thing per file, files under 200 lines, no hardcoded user-facing text, `src/engine/core/**` imports nothing outside core.
- Icons: reuse the app's existing icon (`public/favicon.ico`) if one is ever needed; never draw new ones.
- **Port, do not reinvent.** The prototype is tuned and approved; read its code and carry its structure, numbers, shaders and timings into clean TypeScript modules under the v4 architecture (one public thing per file, ≤ 200 lines, config objects with a `low` tier block, nothing allocated per frame, everything disposable). Where v4 already has a module for the job, extend it instead of adding a parallel one.
- `src/engine/core/**` stays pure; render code reads the snapshot only.
- No new packages.

## Bead

`long18_github_io-u6b.3` — GPU particle system from the prototype vfx.js

## Goal

Source: `/Users/long18/Desktop/Projects/Port/prototypes/layers/10-scene/vfx.js` (all of it) and `/Users/long18/Desktop/Projects/Port/prototypes/layers/10-scene/README.md` §1 particles; spec `/Users/long18/Desktop/Projects/Port/docs/features/rendering/README.md` §6.
1. `src/engine/render/vfx/`: one instanced mesh per effect with its own shader, all motion in the vertex shader from time; kinds `spark` (pixel square with glow, additive), `petal`, `dust`, `ember`; box wrap, face fade, swirl that quickens with scroll speed, slide-in entry; counts and a `low` block in a config.
2. API: `createParticles(kind, config, palette)` → `{ object, update(time, speed), setEntry(t), dispose() }`; `update` only writes uniforms.
3. Do not edit stage folders (a later wave replaces the CPU sparks/embers). Note in `docs/features/rendering/README.md`.

## Tests

Unit tests: each kind builds an InstancedMesh with the configured count (low tier fewer); update writes uniforms only (no allocation: same uniform objects); dispose releases geometry and material. `pnpm verify` passes.

## Owns

`src/engine/render/vfx/**`, `tests/engine/render/vfx/**`, `docs/features/rendering/README.md` (particles row only).

## Report path

`/private/tmp/claude-502/-Users-long18-Desktop-Projects-long18-github-io/467ff289-5818-487b-8e06-b68f2fbffe61/scratchpad/long18_github_io-u6b.3.txt` — only there, not under docs/.

## Known gaps

- None recorded yet.
