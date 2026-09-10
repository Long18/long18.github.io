# Worker brief — long18_github_io-3fm.15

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
- Refactor only: behaviour unchanged. Do not edit `tests/engine/core/engine.test.ts`; it must stay green as-is.

## Bead

`long18_github_io-3fm.15` — Split engine facade under 200 lines and tighten core import test

## Goal

1. `src/engine/core/engine/engine.ts` is 355 lines. Move stage-end advance (gate completion, auto/click advance, widening the clamp) and hand-over handling into sibling files in the same folder so every file is ≤ 200 lines. Keep `createEngine` and all exported names and types where callers import them today.
2. `tests/architecture.test.ts`: replace the parent-depth heuristic with path resolution — resolve each relative specifier against the importing file (`node:path` posix `join`/`normalize` on the repo-relative path) and record a violation when the result does not start with `src/engine/core/`. Extract the check into a small pure function in the test file and add a case asserting `src/engine/core/x.ts` importing `../render/y` is a violation and `src/engine/core/a/b.ts` importing `../c/d` is not.

## Owns

`src/engine/core/engine/**`, `tests/architecture.test.ts`.

## Report path

`/private/tmp/claude-502/-Users-long18-Desktop-Projects-long18-github-io/467ff289-5818-487b-8e06-b68f2fbffe61/scratchpad/long18_github_io-3fm.15.txt` — only there, not under docs/. Include `wc -l src/engine/core/engine/*.ts` in NOTES.

## Known gaps

- None recorded yet.
