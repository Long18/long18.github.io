# Worker brief — long18_github_io-1cz.7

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
- Two other workers run at the same time (mode selection: `src/main.tsx`, `src/plain/mode/`, `src/plain/home-page.tsx`, `src/i18n/*.json`; SEO: `scripts/prerender.mjs`, `src/plain/render-page.tsx`, `src/plain/seo/`; accessibility: Playwright files, `package.json`, `vitest.config.ts`, `.github/workflows/verify.yml`, plain page/layout fixes except `home-page.tsx`). Touch only what you own. If `pnpm verify` fails only in files you do not own, wait 60 s, rerun once, then report naming them.
- No new packages. Spec (read-only): `/Users/long18/Desktop/Projects/Port/docs/features/fallback-mode/README.md` §1, decision D22.

## Bead

`long18_github_io-1cz.7` — Mode selection: experience over the plain home

## Goal

1. `src/plain/mode/choose-mode.ts` (pure): `chooseMode({ webgl, reducedMotion, stored, query })` → `'experience' | 'plain'`. Order: `?plain` → plain; `?experience` → experience; a stored choice; no WebGL → plain; reduced motion → plain; else experience. Also `nextStoredChoice(query, stored)` (a query choice is remembered).
2. `src/plain/mode/mode-storage.ts`: read/write the choice in `localStorage` (key `portfolio.mode`), every access in try/catch.
3. `src/main.tsx`: on `/` and `/vi/`, detect WebGL (a throwaway canvas `getContext('webgl2')`), reduced motion, stored choice and query; mount the experience only when `chooseMode` says so, otherwise leave the pre-rendered plain home untouched. Other plain routes and `/admin` unchanged.
4. `src/plain/home-page.tsx`: a visible link "Open the interactive version" → `?experience` (same locale), and keep the FAQ answer consistent. New keys `plain.home.openExperience` in `en.json` and `vi.json` (list VI in NOTES).

## Tests

`tests/plain/choose-mode.test.ts` (every branch and the remembering rule); storage helper with a throwing `localStorage` stub; home page renders the link.

## Owns

`src/plain/mode/**`, `src/main.tsx`, `src/plain/home-page.tsx`, `src/i18n/en.json`, `src/i18n/vi.json`, `tests/plain/choose-mode.test.ts`, `tests/plain/mode-storage.test.ts`, `docs/features/fallback-mode/README.md`.

## Report path

`/private/tmp/claude-502/-Users-long18-Desktop-Projects-long18-github-io/467ff289-5818-487b-8e06-b68f2fbffe61/scratchpad/long18_github_io-1cz.7.txt` — only there, not under docs/.

## Known gaps

- None recorded yet.
