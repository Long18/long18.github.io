# Worker brief — long18_github_io-kab.19.15

Status: Draft

## Worker contract

- Do only the bead task named. Do not expand scope. Do not use thinking/reasoning mode. Execute → test → report in the STATUS/METRICS shape from `docs/orchestration/orchestrator-brief.md`.
- If blocked, stop and return ASK. No command over 10 minutes, no task over 30 minutes. Do not install browsers or packages. Do not commit or push.
- Claim with `bd update <id> --claim`. Do NOT close the bead: the orchestrator closes it after looking at the shots.
- Other workers edit `src/engine/stages/press-start/**`, `src/engine/stages/player/subjects/hand-*.ts`, `src/engine/stages/timeline/**`, `src/panels/explore/**` now. Touch ONLY "Owns". If `pnpm verify` fails only outside Owns, wait 60 s, rerun once, then report the files.
- Run `perl -e 'alarm 600; exec @ARGV' pnpm verify`. Lint fails on any warning.
- A dev server is already running on `http://localhost:5173`. Do not start or stop one. Shoot only your pair: `FIDELITY_ONLY=stage-3-stack perl -e 'alarm 200; exec @ARGV' node scripts/fidelity-shots.mjs`.
- Never write "matches" in the report. Describe what each PNG shows; the orchestrator judges.

## Bead

`long18_github_io-kab.19.15` — Stage 3: the forge on its tile is missing at the Stack beat; only code sheets show

## Goal

`evidence/fidelity/stage-3-stack-1280x800-pair.png`: Port (left) shows the forge on its grass tile to the right of the tunnel centre, ringed by skill coins (`/Users/long18/Desktop/Projects/Port/prototypes/layers/10-scene/subjects/stack.js`, `scene.js` Stage 3). v4 (right) shows the tunnel and two code sheets, but no forge, tile or coins.

1. Find why the workshop assembly is not visible at that beat: not built (model load or fallback), scaled to nothing, placed off-screen, hidden by the scrub, or behind the tunnel backdrop. Log its world position/scale and visibility once in dev (remove before reporting) and put the numbers in NOTES.
2. Fix the cause so the forge, tile and coins sit where Port puts them at that beat, at both sizes. Tests first for any placement maths you change (`src/engine/stages/stack/fit-assembly.ts`, `stack-view-workshop.ts` and their tests exist).

## Owns

`src/engine/stages/stack/**`, `tests/engine/stages/stack/**`, `docs/features/stages/README.md` (Stage 3 lines only).

## Report path

`/private/tmp/cursor-orch/long18_github_io-kab.19.15.txt` — only there.

## Known gaps

- None recorded yet.
