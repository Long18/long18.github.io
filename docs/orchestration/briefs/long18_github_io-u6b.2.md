# Worker brief — long18_github_io-u6b.2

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
- Other workers run at the same time (u6b.1: `src/engine/render/passes/**`, `src/engine/render/shaders/**`, `src/engine/render/grade-config.ts`; u6b.3: `src/engine/render/vfx/**`; u6b.4: `src/hud/**` icon markup, `src/panels/**` close/prev/next buttons, `src/plain/mode/choose-mode.ts`, `index.html`, `public/v1.0`, `public/v2.0`, `public/archive/**`, `src/plain/versions-page.tsx`, `package.json`; u6b.5: `src/engine/stages/explore/**`, `src/panels/explore/**`, `src/i18n/*.json` (explore keys)). Touch only what you own. If `pnpm verify` fails only in files you do not own, wait 60 s, rerun once, then report naming them.
- Run `pnpm verify` with a watchdog: `perl -e 'alarm 600; exec @ARGV' pnpm verify`. Lint fails on any warning.
- Specs are in `/Users/long18/Desktop/Projects/Port` (read-only). This repo re-implements them clean and structured: one public thing per file, files under 200 lines, no hardcoded user-facing text, `src/engine/core/**` imports nothing outside core.
- Icons: reuse the app's existing icon (`public/favicon.ico`) if one is ever needed; never draw new ones.
- **Port, do not reinvent.** The prototype is tuned and approved; read its code and carry its structure, numbers, shaders and timings into clean TypeScript modules under the v4 architecture (one public thing per file, ≤ 200 lines, config objects with a `low` tier block, nothing allocated per frame, everything disposable). Where v4 already has a module for the job, extend it instead of adding a parallel one.
- `src/engine/core/**` stays pure; render code reads the snapshot only.
- No new packages (`RoomEnvironment`, `PMREMGenerator` are in three).

## Bead

`long18_github_io-u6b.2` — Materials and light from the prototype: physical clay and knit, room environment, outlines, contact shadow

## Goal

Source: `/Users/long18/Desktop/Projects/Port/prototypes/layers/10-scene/scene.js` (environment ~line 125, contact shadow ~209, materials), `/Users/long18/Desktop/Projects/Port/prototypes/layers/10-scene/subjects/hand.js` and `player.js` (clay and knit materials), spec `/Users/long18/Desktop/Projects/Port/docs/features/rendering/README.md` §3, §5, `/Users/long18/Desktop/Projects/Port/docs/decisions.md` D38.
v4 today: MeshStandardMaterial everywhere plus `src/engine/render/placeholder-lights.ts` (marked shortcut).
1. `src/engine/render/materials/`: `createClayMaterial`, `createKnitMaterial` (MeshPhysical with clearcoat/sheen as the prototype), `createInkOutline(mesh, thickness)` (inverted hull in `--color-ink`), `createContactShadow(size)` (soft blob texture generated once); palette from the stage context. Each returns disposables.
2. Room environment PMREM installed once on the director's scene (delete `placeholder-lights.ts`; keep at most the light the prototype uses).
3. Shadow map only on the top tier (2048 px) as rendering §5; blob shadow on every tier.
4. Do not edit stage folders; a later wave adopts these per stage. Update `docs/features/rendering/README.md`.

## Tests

Unit tests: each factory returns the right material type/params and disposes; environment installed once and disposed with the director; shadow map only on high. `pnpm verify` passes; `perl -e 'alarm 420; exec @ARGV' pnpm test:a11y` passes.

## Owns

`src/engine/render/materials/**`, `src/engine/render/placeholder-lights.ts` (delete), `src/engine/render/scene-director.ts` (environment install/dispose only), matching tests, `docs/features/rendering/README.md` (materials rows only).

## Report path

`/private/tmp/claude-502/-Users-long18-Desktop-Projects-long18-github-io/467ff289-5818-487b-8e06-b68f2fbffe61/scratchpad/long18_github_io-u6b.2.txt` — only there, not under docs/.

## Known gaps

- None recorded yet.
