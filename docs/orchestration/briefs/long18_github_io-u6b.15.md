# Worker brief — long18_github_io-u6b.15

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
- Other workers run at the same time (u6b.12: `src/engine/stages/press-start/**`; u6b.13: `src/engine/stages/player/**`; u6b.14: `src/engine/stages/shipped/**`; u6b.16: `src/engine/stages/timeline/**`; u6b.17: `src/engine/stages/explore/**`). Touch only what you own. If `pnpm verify` fails only in files you do not own, wait 60 s, rerun once, then report naming them.
- Run `pnpm verify` with a watchdog: `perl -e 'alarm 600; exec @ARGV' pnpm verify`. Lint fails on any warning.
- Specs are in `/Users/long18/Desktop/Projects/Port` (read-only). This repo re-implements them clean and structured: one public thing per file, files under 200 lines, no hardcoded user-facing text, `src/engine/core/**` imports nothing outside core.
- Icons: reuse the app's existing icon (`public/favicon.ico`) if one is ever needed; never draw new ones.
- **Port, do not reinvent.** Read the prototype subject and carry its structure, numbers, shaders and timings into clean TypeScript in this stage folder, using the shared modules now built: materials `src/engine/render/materials/**`, particles `src/engine/render/vfx/**`, grade looks (`GradeLook`, the view's `look` getter) and front scene from `src/engine/render/passes/**`. Do not edit those shared modules; if one lacks something, state it in NOTES.
- One subject per file, ≤ 200 lines, config with a `low` block, nothing allocated per frame, everything tracked for disposal, primitive fallback kept when assets are absent.
- Keep the in-frame test (`tests/engine/stages/in-frame.test.ts`) and the e2e smoke green.

## Bead

`long18_github_io-u6b.15` — Stage 3 fidelity

## Goal

Source: `/Users/long18/Desktop/Projects/Port/prototypes/layers/10-scene/subjects/stack.js`, `/Users/long18/Desktop/Projects/Port/prototypes/layers/10-scene/README.md` §2–§4, `/Users/long18/Desktop/Projects/Port/prototypes/layers/10-scene/scene.js` for how the subject is staged; spec `/Users/long18/Desktop/Projects/Port/docs/features/stages/03-stack.md` §3–§4, §9.
- Stack chips and coins linked: chips show the same skill icon as the coin (`src/engine/stages/stack/skill-icons.ts`); hovering a chip lifts its coin and vice versa (emit/listen with a small DOM CustomEvent `portfolio:stack-hover` with the skill id; the panels file `src/panels/stage-panel-slots.tsx` may be edited for the chip part only).
- Tunnel hold look (push forward, rings pulse ×(1 + 2p), +12% exposure, deeper vignette) through the grade look; embers via `createParticles('ember', …)` replacing the CPU embers; forge in the clay material with outlines.
List what still differs from the prototype in NOTES (be specific).

## Tests

Stage tests: end state after enter + scrub(1); disposal counts; low tier lighter; new behaviour covered (timings, hooks). `pnpm verify` passes; `perl -e 'alarm 420; exec @ARGV' pnpm test:a11y` passes.

## Owns

`src/engine/stages/stack/**`, `tests/engine/stages/stack/**`, `src/panels/stage-panel-slots.tsx` (chip part only).

## Report path

`/private/tmp/claude-502/-Users-long18-Desktop-Projects-long18-github-io/467ff289-5818-487b-8e06-b68f2fbffe61/scratchpad/long18_github_io-u6b.15.txt` — only there, not under docs/.

## Known gaps

- None recorded yet.
