# Worker brief — long18_github_io-kab.19.6

Status: Draft

## Worker contract

- Do only the bead task named. Do not expand scope. Do not use thinking/reasoning mode. Execute → test → report in the STATUS/METRICS shape from `docs/orchestration/orchestrator-brief.md`.
- If blocked, stop and return ASK. No command over 10 minutes, no task over 30 minutes. Do not install browsers or packages. Do not commit or push.
- Claim with `bd update <id> --claim`. Do NOT close the bead: the orchestrator closes it after looking at the shots.
- Touch ONLY "Owns". If `pnpm verify` fails only outside Owns, wait 60 s, rerun once, then report the files.
- Run `perl -e 'alarm 600; exec @ARGV' pnpm verify`. Lint fails on any warning.
- A dev server is already running on `http://localhost:5173`. Do not start or stop one. Shoot only: `FIDELITY_ONLY=stage-1-player perl -e 'alarm 200; exec @ARGV' node scripts/fidelity-shots.mjs`.
- Never write "matches". Put measured numbers in NOTES; the orchestrator judges the PNGs.

## Bead

`long18_github_io-kab.19.6` — Stage 1 hands still overscale vs Port (reject pass)

## Orchestrator reject (do not claim pass without fixing this)

Compared `evidence/fidelity/stage-1-player-1280x800-{port,v4}.png` at 16:12:

- Port: clay/ink hands hug the left and right edges; sleeves mostly off-screen. Lower-half yellowish knit pixels ≈ **1.9%**.
- v4 after last pass: long yellow sleeve still spans into the hills; palms larger than before but composition wrong. Lower-half yellowish ≈ **4.7%** (~2.5× Port).
- Config numbers already mirror Port (`HAND_LEN` 0.2, `TIP_GAP` [0.5,0.32], sleeve `size*6`). The bug is likely **native size used for scale**, **layout unit**, **closeness/scrub at the shot beat**, or **camera/subject frame** pulling more sleeve into view — not missing constants.

## Steps

1. Log once (dev, remove before report) at the Stage 1 fidelity beat: `frame.unit`/`viewW`/`viewH`, `closeness`, `worldLen`, `nativeLen` (`layoutScaleLength`), `group.scale`, world AABB of each hand group. Compare to Port `player.js` `layout()` + `placeHand` at the same tip distances.
2. Fix so Port and v4 lower-half yellow knit share are within ~±0.5 pp at 1280×800 (target ≈1.9%), and hands sit at the L/R edges like Port — not a yellow bar across the landscape.
3. Tests first for any maths change. Keep Stage 0 gate path unchanged (`handLength` four× sleeve).
4. Reshoot both sizes. In NOTES report the new yellow-% if you measure it, plus the placement log numbers.

## Owns

`src/engine/stages/player/**`, matching tests under `tests/engine/stages/player/**`, `docs/features/stages/README.md` (Stage 1 lines only).

## Report path

`/private/tmp/cursor-orch/long18_github_io-kab.19.6.txt` — overwrite only there.

## Known gaps

- None recorded yet.
