# Worker brief — long18_github_io-kab.19.16

Status: Draft

## Worker contract

- Do only the bead task named. Do not expand scope. Do not use thinking/reasoning mode. Execute → test → report in the STATUS/METRICS shape from `docs/orchestration/orchestrator-brief.md`.
- If blocked, stop and return ASK. No command over 10 minutes, no task over 30 minutes. Do not install browsers or packages. Do not commit or push.
- Claim with `bd update <id> --claim`. Do NOT close the bead: the orchestrator closes it after looking at the shots.
- Other workers edit `src/engine/stages/press-start/**`, `src/engine/stages/player/subjects/hand-*.ts`, `src/engine/stages/stack/**`, `src/panels/explore/**` now. Touch ONLY "Owns". If `pnpm verify` fails only outside Owns, wait 60 s, rerun once, then report the files.
- Run `perl -e 'alarm 600; exec @ARGV' pnpm verify`. Lint fails on any warning. No user-facing text hardcoded: years and labels come from the content snapshot.
- A dev server is already running on `http://localhost:5173`. Do not start or stop one. Shoot only your pair: `FIDELITY_ONLY=stage-4-timeline perl -e 'alarm 200; exec @ARGV' node scripts/fidelity-shots.mjs`.
- Never write "matches" in the report. Describe what each PNG shows; the orchestrator judges.

## Bead

`long18_github_io-kab.19.16` — Stage 4: clouds without the town below, no year headline, cards drawn as flat rectangles

## Goal

`evidence/fidelity/stage-4-timeline-1280x800-pair.png`: Port (left, `/Users/long18/Desktop/Projects/Port/prototypes/layers/10-scene/subjects/path.js` and the Stage 4 screen `prototypes/screens/stage-4-timeline.html`) flies through clouds down to the town map, which shows through the clouds, with the current year range ("2025 –") large in the centre. v4 (right) shows a pale cloud field with flat grey, yellow and red rectangles and no year text.

1. Read `path.js` and list in NOTES what Port draws at this beat (cloud layers, town map plane, year label, cards) and which of them v4 builds in `src/engine/stages/timeline/**` (`experience-years-label.ts`, `timeline-front.ts`, `subjects/**`).
2. Make the town map show below the clouds as Port does (`public/art/town-map.jpg` already loads for Stage 5), and the year label show large and readable. If the rectangles are fallbacks for card textures that fail to load, fix the load; if they are Port's cards, give them Port's look.
3. Tests first for any maths you change (layer depths, label placement).

## Owns

`src/engine/stages/timeline/**`, `tests/engine/stages/timeline/**`, `docs/features/stages/README.md` (Stage 4 lines only).

## Report path

`/private/tmp/cursor-orch/long18_github_io-kab.19.16.txt` — only there.

## Known gaps

- None recorded yet.
