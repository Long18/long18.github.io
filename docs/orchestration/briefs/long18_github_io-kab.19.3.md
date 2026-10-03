# Worker brief — long18_github_io-kab.19.3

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
- Run `pnpm verify` with a watchdog: `perl -e 'alarm 600; exec @ARGV' pnpm verify`. Lint fails on any warning.
- Specs are in `/Users/long18/Desktop/Projects/Port` (read-only). Re-implement them clean and structured: one public thing per file, files under 200 lines, no hardcoded user-facing text, nothing created inside the frame loop, `src/engine/core/**` imports nothing outside core. Match the prototype's numbers exactly.
- Another orchestrator's workers may be editing `src/hud/**`, `src/visitor/**`, `src/plain/visitor/**`, `src/plain/plain-layout.tsx`, `src/plain/routes.ts`, `src/i18n/*.json`. Never touch them. If `pnpm verify` fails only there, say so and judge your own slice by `pnpm exec vitest run <your tests>`, `pnpm exec eslint <your files> --max-warnings 0` and `node scripts/check-file-length.mjs`.
- Shots tool: `/private/tmp/claude-502/-Users-long18--claude-spares-spare-qpSfHG/788f6e35-9727-4ddd-9ca8-bb0340fe7109/scratchpad/shoot-ref.mjs <url> <out.png> <width> <height> <waitMs>` (Playwright, system Chrome, works on `file://` Port pages). Run it under `perl -e 'alarm 90; exec @ARGV'`. Never install browsers.

## Bead

`long18_github_io-kab.19.3` — Stage 0 matches Port: the clay hand at the pointer, the headline size

## Goal

Reference shots (already taken at 1280×800 after 10 s with the pointer at 40%/38%): Port `/private/tmp/claude-502/-Users-long18--claude-spares-spare-qpSfHG/788f6e35-9727-4ddd-9ca8-bb0340fe7109/scratchpad/port-gate-1280.png`, v4 `/private/tmp/claude-502/-Users-long18--claude-spares-spare-qpSfHG/788f6e35-9727-4ddd-9ca8-bb0340fe7109/scratchpad/v4-gate-1280.png`. Port shows the clay hand, index up, yellow sleeve and cuff, fingertip glow at the pointer, from the bottom edge; v4 shows no hand. Port's headline "William / Game Engineer" is large display type at the top left; v4's is small.

1. Hand: port `/Users/long18/Desktop/Projects/Port/prototypes/layers/10-scene/subjects/hand.js` placement exactly: each update, `visible = 2 * distance * tan(fov/2)` with the framing distance the director now uses (kab.19.1/.2: `distanceForSubjectFrame`; expose it to the stage through the existing stage context, read-only), scale `visible * 0.5 / length`, fingertip on the pointer ray at that distance (centre with no pointer yet), ease `HAND_EASE`, rise over `HAND_MOVE_S`, drop on acceptance. Find why v4's hand is not visible (front scene camera, scale, distance, visibility toggle in `syncFrontSceneVisibility`, load) and fix the cause. `fingertipWorldFromNdc` in `src/engine/stages/press-start/hand-pointer.ts` returns `dir.clone()` every frame: write into a caller-owned vector instead.
2. Headline: match Port's `.scene__headline` and its `small` (`prototypes/layers/10-scene/scene.css`, `prototypes/shared/tokens.css`) for size, weight, family, colour and position at both widths, in `src/panels/stage-headline.tsx` and its CSS.
3. Acceptance: take v4 shots at 1280×800 and 375×812 with the same tool and settings, Port shots at 375×812 too, and compare by eye; the hand and headline must match in size and place within ~5%. Put the shot paths in the report.

Tests: hand placement maths (scale from distance and fov; tip on the pointer ray; no allocation per call), and the bug cause as a failing-then-passing test. Lint and the owned tests pass.

## Owns

`src/engine/stages/press-start/**`, `src/engine/stages/stage-context.ts` (one read-only field if needed), `src/engine/render/scene-director-wire.ts` / `scene-director-frame-subject.ts` (only to pass the distance), `src/panels/stage-headline.tsx`, `src/styles/stage-panels.css` (headline rules only), matching tests under `tests/engine/**` and `tests/panels/**`.

## Report path

`/private/tmp/claude-502/-Users-long18--claude-spares-spare-qpSfHG/788f6e35-9727-4ddd-9ca8-bb0340fe7109/scratchpad/long18_github_io-kab.19.3.txt` — only there, not under docs/.

## Known gaps

- None recorded yet.
