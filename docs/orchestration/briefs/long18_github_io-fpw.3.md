# Worker brief — long18_github_io-fpw.3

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
## Bead

`long18_github_io-fpw.3` — Minimal Vite entry with clear canvas and quality stub

## Goal

- `src/engine/core/quality/quality-manager.ts`: pure TS. Input `{ deviceMemoryGb?, hardwareConcurrency?, prefersReducedMotion, saveData? }` → tier `'low'|'medium'|'high'` + `pixelRatioCap`. No DOM/three/React imports (eslint enforces). Unit tests in `tests/engine/core/quality-manager.test.ts`.
- `src/engine/render/clear-canvas.ts`: plain WebGL2 context on a canvas, clear to the token background colour read from CSS var. No three (not installed; do not add packages).
- `src/main.tsx`: import `./styles/tokens.css`, mount full-viewport canvas, read browser signals, call quality manager, call clear-canvas. No user-facing text.

## Owns

`src/main.tsx`, `src/engine/core/quality/**`, `src/engine/render/clear-canvas.ts`, `tests/engine/core/quality-manager.test.ts`, `docs/features/` engine/quality doc Known gaps if one exists.

## Out of scope

Loading/asset loader (fpw.6), package.json, docs/README.md, three.

## Report path

`/private/tmp/claude-502/-Users-long18-Desktop-Projects-long18-github-io/467ff289-5818-487b-8e06-b68f2fbffe61/scratchpad/long18_github_io-fpw.3.txt` (the orchestrator files it under docs/orchestration/reports/)

## Known gaps

- None recorded yet.
