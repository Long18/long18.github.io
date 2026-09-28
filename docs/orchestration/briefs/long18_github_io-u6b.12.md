# Worker brief — long18_github_io-u6b.12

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
- Other workers run at the same time (u6b.13: `src/engine/stages/player/**`; u6b.14: `src/engine/stages/shipped/**`; u6b.15: `src/engine/stages/stack/**`; u6b.16: `src/engine/stages/timeline/**`; u6b.17: `src/engine/stages/explore/**`). Touch only what you own. If `pnpm verify` fails only in files you do not own, wait 60 s, rerun once, then report naming them.
- Run `pnpm verify` with a watchdog: `perl -e 'alarm 600; exec @ARGV' pnpm verify`. Lint fails on any warning.
- Specs are in `/Users/long18/Desktop/Projects/Port` (read-only). This repo re-implements them clean and structured: one public thing per file, files under 200 lines, no hardcoded user-facing text, `src/engine/core/**` imports nothing outside core.
- Icons: reuse the app's existing icon (`public/favicon.ico`) if one is ever needed; never draw new ones.
- **Port, do not reinvent.** Read the prototype subject and carry its structure, numbers, shaders and timings into clean TypeScript in this stage folder, using the shared modules now built: materials `src/engine/render/materials/**`, particles `src/engine/render/vfx/**`, grade looks (`GradeLook`, the view's `look` getter) and front scene from `src/engine/render/passes/**`. Do not edit those shared modules; if one lacks something, state it in NOTES.
- One subject per file, ≤ 200 lines, config with a `low` block, nothing allocated per frame, everything tracked for disposal, primitive fallback kept when assets are absent.
- Keep the in-frame test (`tests/engine/stages/in-frame.test.ts`) and the e2e smoke green.

## Bead

`long18_github_io-u6b.12` — Stage 0 fidelity

## Goal

Source: `/Users/long18/Desktop/Projects/Port/prototypes/layers/10-scene/subjects/hand.js`, `/Users/long18/Desktop/Projects/Port/prototypes/layers/10-scene/README.md` §2–§4, `/Users/long18/Desktop/Projects/Port/prototypes/layers/10-scene/scene.js` for how the subject is staged; spec `/Users/long18/Desktop/Projects/Port/docs/features/stages/00-press-start.md` §3–§4, §9.
- Fingertip follows the pointer (D42): the hand rises from below when the gate is ready, eases toward the pointer, glows at the tip while holding or drawing, drops away once the gate is passed. Pointer comes from the existing pointer path the director already feeds (`onPointer`/rig); add a small optional `pointer(x, y)` hook on the view if needed and state the one director line in NOTES.
- Frost (D43) through the new frost pass (`src/engine/render/passes/**`): trail from the pointer, octagon spread, melt from the centre — tuned as the prototype.
- **Bug seen in the browser:** the frost washes the whole frame near-white, the hand disappears and the white HUD headline is unreadable on a stage whose tone is `dark`. The frame must keep the prototype's dark look with frost as an overlay, and the headline and HUD text must keep WCAG AA contrast over it. Add a test that the stage's frost/grade settings at t=0 keep the backdrop luminance below a threshold you justify from the prototype (dark tone).
List what still differs from the prototype in NOTES (be specific).

## Tests

Stage tests: end state after enter + scrub(1); disposal counts; low tier lighter; new behaviour covered (timings, hooks). `pnpm verify` passes; `perl -e 'alarm 420; exec @ARGV' pnpm test:a11y` passes.

## Owns

`src/engine/stages/press-start/**`, `tests/engine/stages/press-start/**`, `src/content/stages.ts` (Stage 0 tone only if justified).

## Report path

`/private/tmp/claude-502/-Users-long18-Desktop-Projects-long18-github-io/467ff289-5818-487b-8e06-b68f2fbffe61/scratchpad/long18_github_io-u6b.12.txt` — only there, not under docs/.

## Known gaps

- None recorded yet.
