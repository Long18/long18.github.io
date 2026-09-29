# Worker brief — long18_github_io-u6b.18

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
- You are the only worker running.
- Run `pnpm verify` with a watchdog: `perl -e 'alarm 600; exec @ARGV' pnpm verify`. Lint fails on any warning.
- Specs are in `/Users/long18/Desktop/Projects/Port` (read-only). This repo re-implements them clean and structured: one public thing per file, files under 200 lines, no hardcoded user-facing text, `src/engine/core/**` imports nothing outside core.
- Icons: reuse the app's existing icon (`public/favicon.ico`) if one is ever needed; never draw new ones.
- No new packages. Keep `src/engine/render/scene-director.ts` ≤ 200 lines by moving wiring into small sibling modules.
- Read the six stage reports first: `docs/orchestration/reports/long18_github_io-u6b.12.txt` … `u6b.17.txt` (they list exactly what each stage exposes and what the director must call).

## Bead

`long18_github_io-u6b.18` — Wire stage hooks into the director: pointer, front scene, grade looks, gate-driven frost

## Goal

1. Contract (`src/engine/stages/stage-view.ts`): add optional `pointer?(x, y)`, `mountFront?(front: Object3D)`, and widen `look` to `number | GradeLook` (type from `src/engine/render/passes/**`). Stages already implement these locally; make their local types use the contract.
2. Director: forward the normalised pointer to the active view's `pointer`; after build, call `mountFront(passChain.frontScene)` for views that have it (Stage 0 hand, Stage 4 years line); each frame read the active view's `look` — a number keeps the existing hold path, a `GradeLook` is fed to the grade pass (Stage 1 exit look and colour seep, Stage 2 shatter, Stage 3 tunnel).
3. Frost (`pass-chain-frame` / frost pass): today `uFreeze`/`uWhite` follow `loadProgress` with a fixed cursor, so once loading ends the frame washes near-white and Stage 0's white HUD text is unreadable. Drive frost as the prototype does (`/Users/long18/Desktop/Projects/Port/prototypes/layers/10-scene/scene.js` and `/Users/long18/Desktop/Projects/Port/prototypes/layers/10-scene/subjects/hand.js`: freeze from the gate state, trail from the pointer, octagon spread, melt from the centre on acceptance/hold completion), and keep Stage 0's frame dark enough for its `dark` tone. Add a test asserting the frost uniforms after loading completes with no input keep the frame below a white-wash threshold.
4. Shared hold grade: add the ripple from the hold button (`0.4 + 0.6p`, prototype `game.js`) for the shatter look.
5. Registry (`src/engine/stages/stage-registry.ts`): pass Stage 4's years from the snapshot (`timelineViewDataFromSnapshot` the timeline worker added).
6. Update `docs/features/rendering/README.md` and `docs/features/stages/README.md` status lines; remove stale Known gaps.

## Tests

Director tests for each wire (pointer forwarded to the active view only; mountFront called once per view; GradeLook reaches the grade, number keeps the hold path); frost test above; registry test for years. `pnpm verify` passes; `perl -e 'alarm 420; exec @ARGV' pnpm test:a11y` passes.

## Owns

`src/engine/stages/stage-view.ts`, local view type lines in `src/engine/stages/*/` that duplicate the contract, `src/engine/render/scene-director*.ts`, `src/engine/render/passes/**`, `src/engine/render/shaders/**`, `src/engine/stages/stage-registry.ts`, matching tests, the two READMEs.

## Report path

`/private/tmp/claude-502/-Users-long18-Desktop-Projects-long18-github-io/467ff289-5818-487b-8e06-b68f2fbffe61/scratchpad/long18_github_io-u6b.18.txt` — only there, not under docs/.

## Known gaps

- None recorded yet.
