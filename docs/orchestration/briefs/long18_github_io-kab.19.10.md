# Worker brief — long18_github_io-kab.19.10

Status: Draft

## Worker contract

- Do only the bead task named. Do not expand scope. Do not use thinking/reasoning mode. Execute → test → report in the STATUS/METRICS shape from `docs/orchestration/orchestrator-brief.md`.
- If blocked, stop and return ASK. No command over 10 minutes, no task over 30 minutes. Do not install browsers or packages. Do not commit or push.
- Claim with `bd update <id> --claim`. Do NOT close the bead: the orchestrator closes it after looking at the shots.
- Other workers edit `src/engine/stages/player/**` now. Touch ONLY "Owns". If `pnpm verify` fails only outside Owns, wait 60 s, rerun once, then report the files.
- Run `perl -e 'alarm 600; exec @ARGV' pnpm verify` and `perl -e 'alarm 420; exec @ARGV' pnpm test:a11y`. Lint fails on any warning. Controls stay at least 44 px and never sit under another control or banner.
- A dev server is already running on `http://localhost:5173`. Do not start or stop one. Shoot only: `FIDELITY_ONLY=stage-5-explore perl -e 'alarm 200; exec @ARGV' node scripts/fidelity-shots.mjs`.
- Never write "matches" in the report. Describe what each PNG shows; the orchestrator judges.

## Bead

`long18_github_io-kab.19.10` — Explore filter bar top-right parity with Port

## Facts already measured

- `evidence/fidelity/stage-5-explore-1280x800-pair.png` (16:04): chips are top-right on v4 (`All`, partial `Gam…`) but Port shows the full `explore__bar` (`ALL 26`, category chips) top-right over the map (`prototypes/shared/explore.js`, `prototypes/screens/stage-5-explore.html`).
- Prior partial edits exist in `src/panels/explore/**` and explore CSS — finish them; do not restart from scratch.

## Goal

1. Full category filter bar top-right as Port at 1280×800, below the HUD top row (never under ruler / language / plain banner); narrow 375×812 follows Port.
2. Keep keyboard order and accessible names; update panel tests.

## Owns

`src/panels/explore/**`, explore panel CSS it uses, `tests/panels/explore/**`.

## Report path

`/private/tmp/cursor-orch/long18_github_io-kab.19.10.txt` — only there.

## Known gaps

- None recorded yet.
