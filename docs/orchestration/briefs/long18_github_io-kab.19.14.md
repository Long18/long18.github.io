# Worker brief — long18_github_io-kab.19.14

Status: Draft

## Worker contract

- Do only the bead task named. Do not expand scope. Do not use thinking/reasoning mode. Execute → test → report in the STATUS/METRICS shape from `docs/orchestration/orchestrator-brief.md`.
- If blocked, stop and return ASK. No command over 10 minutes, no task over 30 minutes. Do not install browsers or packages. Do not commit or push.
- Claim with `bd update <id> --claim`. Do NOT close the bead: the orchestrator closes after looking at the shots.
- Other worker may edit press-start / in-frame tests. Touch ONLY "Owns". If verify fails only outside Owns, wait 60 s, rerun once, then report the files.
- Run `perl -e 'alarm 600; exec @ARGV' pnpm verify`. Lint fails on any warning.
- A dev server is already running on `http://localhost:5173`. Do not start or stop one. Shoot: `FIDELITY_ONLY=stage-2-shipped perl -e 'alarm 200; exec @ARGV' node scripts/fidelity-shots.mjs`.
- Never write "matches". Describe PNGs; orchestrator judges.

## Bead

`long18_github_io-kab.19.14` — Stage 2 backdrop: replace invented 0.32 inset with Port backdropStack maths

## Goal

`SHIPPED_BACKDROP_ART_HORIZONTAL_INSET = 0.32` in `src/engine/stages/shipped/shipped-backdrop-layout.ts` was a shot hack from kab.19.13. Port Stage 2 (`prototypes/layers/10-scene/` game/shipped subjects, `vfx.backdropStack` cover, depth 14, parallax 0.015) has **no inset**. Find what Port does (overscan, plane size, UV, cover maths) that hides curtain wings, implement that, and remove or zero the invented inset.

1. Diff Port backdropStack cover sizing vs `shippedBackdropArtPlaneSize` / layout helpers.
2. Tests first for the cover maths. Keep depth 14 and parallax 0.015.
3. Shoot stage-2-shipped at both sizes; NOTES must say whether grey top band / curtain edge returned.

## Owns

`src/engine/stages/shipped/**`, `tests/engine/stages/shipped/**`, `docs/features/stages/README.md` (Stage 2 lines only).

## Report path

`/private/tmp/cursor-orch/long18_github_io-kab.19.14.txt`

## Known gaps

- None recorded yet.
