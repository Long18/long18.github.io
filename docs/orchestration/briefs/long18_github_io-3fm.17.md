# Worker brief — long18_github_io-3fm.17

Status: Draft

## Worker contract

- Do only the bead task named. Do not expand scope.
- Do not rethink architecture; follow `docs/foundation/architecture.md` and `CLAUDE.md`.
- Do not use thinking/reasoning mode. Execute → test → report.
- Report in exact STATUS/METRICS shape from `docs/orchestration/orchestrator-brief.md`.
- If blocked, stop and return ASK. Do not invent policy.
- Do not commit or push. Do not add packages unless the brief says so.
- Claim with `bd update <id> --claim`; close with `bd close <id>` only when acceptance passes.
- Other workers run in parallel: touch ONLY the files listed under "Owns".
- Three other workers build HUD controls under `src/hud/` at the same time; one fixes the engine. Touch only what you own. If `pnpm verify` fails only in files you do not own, wait 60 s and rerun once, then report naming those files.

## Bead

`long18_github_io-3fm.17` — Stage-end gates on stage segments

## Goal

In `src/engine/core/engine/**`, gate behaviour (clamp at the end, `gateVisible` at 95 %/90 %, hold, auto at its threshold, click via `next`, hand-over, advance) must apply to **any segment that has a `gate`**, whatever its `kind`. A segment with no gate scrolls straight into the next one (no clamp). `phase: 'gate'` stays tied to `kind === 'gate'` (the opening gate). The gate snapshot is non-null whenever the active segment has a gate.

## Tests

Extend `tests/engine/core/engine.test.ts` (new cases; do not weaken existing ones) using `STAGES` from `src/content/stages.ts` via `toSegment`: scroll stops at the end of `shipped` until held; gate shows at 95 %; a full hold advances to `stack`; `player`'s auto gate advances on its own; `explore` (no gate) is the last stage and scroll clamps at the end of the timeline; jump to `timeline` lands identical to scrolling there.

## Owns

`src/engine/core/engine/**`, `tests/engine/core/engine.test.ts`, `docs/features/engine/README.md` (remove the gap this closes). Every file ≤ 200 lines.

## Report path

`/private/tmp/claude-502/-Users-long18-Desktop-Projects-long18-github-io/467ff289-5818-487b-8e06-b68f2fbffe61/scratchpad/long18_github_io-3fm.17.txt` — only there, not under docs/.

## Known gaps

- None recorded yet.
