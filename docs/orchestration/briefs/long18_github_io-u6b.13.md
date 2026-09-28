# Worker brief — long18_github_io-u6b.13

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
- Other workers run at the same time (u6b.12: `src/engine/stages/press-start/**`; u6b.14: `src/engine/stages/shipped/**`; u6b.15: `src/engine/stages/stack/**`; u6b.16: `src/engine/stages/timeline/**`; u6b.17: `src/engine/stages/explore/**`). Touch only what you own. If `pnpm verify` fails only in files you do not own, wait 60 s, rerun once, then report naming them.
- Run `pnpm verify` with a watchdog: `perl -e 'alarm 600; exec @ARGV' pnpm verify`. Lint fails on any warning.
- Specs are in `/Users/long18/Desktop/Projects/Port` (read-only). This repo re-implements them clean and structured: one public thing per file, files under 200 lines, no hardcoded user-facing text, `src/engine/core/**` imports nothing outside core.
- Icons: reuse the app's existing icon (`public/favicon.ico`) if one is ever needed; never draw new ones.
- **Port, do not reinvent.** Read the prototype subject and carry its structure, numbers, shaders and timings into clean TypeScript in this stage folder, using the shared modules now built: materials `src/engine/render/materials/**`, particles `src/engine/render/vfx/**`, grade looks (`GradeLook`, the view's `look` getter) and front scene from `src/engine/render/passes/**`. Do not edit those shared modules; if one lacks something, state it in NOTES.
- One subject per file, ≤ 200 lines, config with a `low` block, nothing allocated per frame, everything tracked for disposal, primitive fallback kept when assets are absent.
- Keep the in-frame test (`tests/engine/stages/in-frame.test.ts`) and the e2e smoke green.

## Bead

`long18_github_io-u6b.13` — Stage 1 fidelity

## Goal

Source: `/Users/long18/Desktop/Projects/Port/prototypes/layers/10-scene/subjects/player.js`, `/Users/long18/Desktop/Projects/Port/prototypes/layers/10-scene/README.md` §2–§4, `/Users/long18/Desktop/Projects/Port/prototypes/layers/10-scene/scene.js` for how the subject is staged; spec `/Users/long18/Desktop/Projects/Port/docs/features/stages/01-player.md` §3–§4, §9.
- Finger curl per joint (bones) with a time stir, knitted sleeves (48 segments, torus cuff) in the knit material, clay hand in the clay material, both from `src/engine/render/materials/**`.
- Knight: `AnimationMixer` with the GLB's Idle and Cheer clips (cheer once when the card arrives at 30%, and on poke), fades as the prototype; the mixer updates in `update(dt)` and is disposed.
- Coin ring (§4): 4 coins pop out at 10/17/24/31%, back at 40–44.5%, ring speed 10π/60 rad/s × max(0.3, 1 + 3 × speed); clicking a hand turns the coins in a wave.
- Colour seeping in from the edges over 1.6 s after the paper (D45) via the grade's saturation.
- Replace the CPU sparks with `createParticles('spark', …)` from `src/engine/render/vfx/**`; exit look values (exposure 0.44, contrast 1.54, tint 0.5 at 70–88%) through the grade look.
List what still differs from the prototype in NOTES (be specific).

## Tests

Stage tests: end state after enter + scrub(1); disposal counts; low tier lighter; new behaviour covered (timings, hooks). `pnpm verify` passes; `perl -e 'alarm 420; exec @ARGV' pnpm test:a11y` passes.

## Owns

`src/engine/stages/player/**`, `tests/engine/stages/player/**`.

## Report path

`/private/tmp/claude-502/-Users-long18-Desktop-Projects-long18-github-io/467ff289-5818-487b-8e06-b68f2fbffe61/scratchpad/long18_github_io-u6b.13.txt` — only there, not under docs/.

## Known gaps

- None recorded yet.
