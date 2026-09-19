# Worker brief — long18_github_io-1cz.2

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
- Two other workers run at the same time (fonts in `public/fonts` + `src/styles/base.css`; HUD tone in `src/styles/tokens.css`). Touch only what you own. If `pnpm verify` fails only in files you do not own, wait 60 s, rerun once, then report naming them.
- No packages. Copy only files whose licence travels with them.

## Bead

`long18_github_io-1cz.2` — Self-host Baloo 2 and Nunito with licences recorded

## Goal

1. Copy the six `.woff2` files and both `LICENSE-*.txt` from `/Users/long18/Desktop/Projects/Port/prototypes/shared/fonts/` (read-only) into `public/fonts/`.
2. `docs/assets/manifest.md`: one row per font family — source, licence (SIL OFL 1.1, file path), subsets, where used. Remove the "Fonts … not checked in" gap for fonts only.
3. `src/styles/base.css`: `@font-face` for each file with `font-display: swap`, variable weight range, and the standard `unicode-range` for latin, latin-ext and vietnamese; the families must match the names the tokens already use (`--font-*` in `src/styles/tokens.css`; read, do not edit).
4. `pnpm build` and check the fonts are in `dist/fonts/`.

## Owns

`public/fonts/**`, `src/styles/base.css`, `docs/assets/manifest.md`.

## Report path

`/private/tmp/claude-502/-Users-long18-Desktop-Projects-long18-github-io/467ff289-5818-487b-8e06-b68f2fbffe61/scratchpad/long18_github_io-1cz.2.txt` — only there, not under docs/.

## Known gaps

- None recorded yet.
