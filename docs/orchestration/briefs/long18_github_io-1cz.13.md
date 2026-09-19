# Worker brief — long18_github_io-1cz.13

Status: Draft

## Worker contract

- Do only the bead task named. Do not expand scope.
- Do not rethink architecture; follow `docs/foundation/architecture.md` and `CLAUDE.md`.
- Do not use thinking/reasoning mode. Execute → test → report.
- Report in exact STATUS/METRICS shape from `docs/orchestration/orchestrator-brief.md`.
- If blocked, stop and return ASK. Do not invent policy.
- Time limits: no single command runs longer than 10 minutes, and a whole task longer than 30 minutes. Do not download browsers, SDKs or other large binaries (`playwright install` included); use what is installed. If a command hits its limit, kill it, report `STATUS: fail` with the command and its last output, and ASK.
- Do not commit or push. Do not add packages unless the brief says so.
- Claim with `bd update <id> --claim`; close with `bd close <id>` only when acceptance passes.
- Other workers run in parallel: touch ONLY the files listed under "Owns".
- You are the only worker running. Run `pnpm verify` with a watchdog: `perl -e 'alarm 600; exec @ARGV' pnpm verify`.
- No new packages. Behaviour must not change: this is a move of non-component exports only.

## Bead

`long18_github_io-1cz.13` — Enforce zero lint warnings in verify

## Goal

CLAUDE.md: verify runs "lint with zero warnings". Today the `lint` script in `package.json` has no `--max-warnings 0`, so 6 `react-refresh/only-export-components` warnings pass.
1. `package.json` `lint`: append `--max-warnings 0`.
2. Move every non-component export out of these files into a sibling kebab-case `.ts` file (one helper module per component, e.g. `hud-plain-offer.tsx` → `plain-offer-state.ts`), and update imports in `src/` and `tests/`:
   - `src/hud/a11y/hud-plain-offer.tsx`
   - `src/hud/a11y/hud-stage-announcer.tsx`
   - `src/plain/render-page.tsx` (the three non-component exports; `scripts/prerender.mjs` imports from it via Vite SSR — keep its import paths working, update them if they move)
3. `tests/e2e/list-plain-page-paths.mjs`: replace `/* eslint-env node */` with globals in `eslint.config.js` or a `/* global */` comment, so ESLint prints no deprecation warning.
4. One line in `docs/foundation/toolchain.md`: lint fails on any warning.

## Tests

Existing tests pass unchanged except import paths. `pnpm run lint` prints 0 warnings. `pnpm verify` passes (pre-render still writes 62 pages).

## Owns

`package.json` (lint script only), `eslint.config.js`, the three files above and their new helper files, imports of them in `src/`, `tests/`, `scripts/prerender.mjs`, `tests/e2e/list-plain-page-paths.mjs`, `docs/foundation/toolchain.md`.

## Report path

`/private/tmp/claude-502/-Users-long18-Desktop-Projects-long18-github-io/467ff289-5818-487b-8e06-b68f2fbffe61/scratchpad/long18_github_io-1cz.13.txt` — only there, not under docs/.

## Known gaps

- None recorded yet.
