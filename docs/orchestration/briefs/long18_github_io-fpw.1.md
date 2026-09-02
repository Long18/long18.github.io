# Worker brief — long18_github_io-fpw.1

Status: Draft

## Worker contract

- Do only the bead task named. Do not expand scope.
- Do not rethink architecture; follow `docs/foundation/architecture.md` and `CLAUDE.md`.
- Do not use thinking/reasoning mode. Execute → test → report.
- Report in exact STATUS/METRICS shape from `docs/orchestration/orchestrator-brief.md`.
- If blocked, stop and return ASK. Do not invent policy.
- Do not commit or push.

## Bead

`long18_github_io-fpw.1` — Lay out src/ folder tree and eslint import boundaries

## Depends on

Prefer after `long18_github_io-p1h.1` lands Vite/pnpm + eslint script. p1h.1 is closed.

## Goal

Create the empty folder tree from `docs/foundation/project-structure.md` and enforce `src/engine/core/**` cannot import three/React/Howler/DOM via eslint `no-restricted-imports` (+ a small architecture unit test if vitest exists).

## Owns

`package.json` (scripts only: lint over `src` + `tests`; append `pnpm run build` to `verify`), `eslint.config.js`, new empty folders under `src/` (use `.gitkeep`; not `src/styles/`), `tests/architecture.test.ts`, `docs/foundation/project-structure.md` Known gaps, `docs/README.md` status table.

Legacy Next `src/app`, `src/components` etc. stay excluded from lint/tsconfig.

## Out of scope

tokens, canvas quality stub, GH Actions, archiving Next, installing three.

## Report path

Write final METRICS report to `docs/orchestration/reports/long18_github_io-fpw.1.txt`.

## Known gaps

- None recorded yet.
