# Worker brief — long18_github_io-3fm.11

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
- One other worker edits `src/engine/core/` at the same time; ignore it.

## Bead

`long18_github_io-3fm.11` — HUD i18n strings EN and VI

## Goal

- `src/i18n/en.json` and `src/i18n/vi.json`: every interface string of the HUD in `/Users/long18/Desktop/Projects/Port/prototypes/layers/20-hud/demo.html` and `/Users/long18/Desktop/Projects/Port/docs/features/hud/README.md` (sound on/off labels, ruler/timeline aria labels, language switch label, hints `scroll`/`hold`/`loading`, keys line, gate label, dock primary action and menu, loader). Flat dotted keys grouped by control, e.g. `hud.sound.on`. Interface strings only; no stage narrative.
- Vietnamese: take it from Port where the same string exists in Vietnamese; otherwise write natural Vietnamese and list those keys in NOTES for owner review.
- `src/i18n/index.ts`: typed `t(locale, key)` with English fallback for a missing Vietnamese key; `Locale = 'en'|'vi'`.
- `tests/i18n-parity.test.ts`: both files have the same key set, no empty values.

## Owns

`src/i18n/**`, `tests/i18n-parity.test.ts`, `docs/features/i18n/README.md` (scope + Known gaps).

## Report path

`/private/tmp/claude-502/-Users-long18-Desktop-Projects-long18-github-io/467ff289-5818-487b-8e06-b68f2fbffe61/scratchpad/long18_github_io-3fm.11.txt` (the orchestrator files it under docs/orchestration/reports/).

## Known gaps

- None recorded yet.
