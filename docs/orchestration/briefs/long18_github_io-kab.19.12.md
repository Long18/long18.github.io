# Worker brief — long18_github_io-kab.19.12

Status: Draft

## Worker contract

- Do only the bead task named. Do not expand scope. Do not use thinking/reasoning mode. Execute → test → report in the STATUS/METRICS shape from `docs/orchestration/orchestrator-brief.md`.
- If blocked, stop and return ASK. No command over 10 minutes, no task over 30 minutes. Do not install browsers or packages. Do not commit or push.
- Claim with `bd update <id> --claim`. Do NOT close the bead: the orchestrator closes after review.
- Other worker may edit `src/engine/stages/shipped/**`. Touch ONLY "Owns". If verify fails only outside Owns, wait 60 s, rerun once, then report the files.
- Run `perl -e 'alarm 600; exec @ARGV' pnpm verify`. Lint fails on any warning.
- Do not start/stop vite. No fidelity shots required unless you change stage placement maths (then `FIDELITY_ONLY=gate`).

## Bead

`long18_github_io-kab.19.12` — in-frame test Stage 0 scrub times

## Goal

`tests/engine/stages/in-frame.test.ts` uses `SCRUB_T = [0, 0.5, 0.95]` globally but for `press-start` only checks `[0.35, 0.5]` and measures `root.children[0]`.

1. Read Port `prototypes/layers/10-scene/subjects/hand.js` and Stage 0 scene: does the hand rise from below / leave frame at t=0 and t=0.95?
2. Either (A) restore full `SCRUB_T` for press-start and fix the stage so the subject stays in frame at those times, or (B) keep the narrowed set and add a short comment citing the Port behaviour that justifies it.
3. Tests first; verify green.

## Owns

`tests/engine/stages/in-frame.test.ts`, and only if option A needs it: `src/engine/stages/press-start/**` plus matching press-start tests. Do not edit shipped/.

## Report path

`/private/tmp/cursor-orch/long18_github_io-kab.19.12.txt`

## Known gaps

- None recorded yet.
