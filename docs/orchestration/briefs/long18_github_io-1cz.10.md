# Worker brief — long18_github_io-1cz.10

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
- Packages approved by the owner (D23): `@playwright/test` (Port pin 1.65.1 or the current compatible version) and `@axe-core/playwright` as devDependencies. Install the Chromium browser with `pnpm exec playwright install chromium`. Nothing else.

## Bead

`long18_github_io-1cz.10` — Accessibility checks on pre-rendered pages

## Goal

1. `playwright.config.ts`: tests in `tests/e2e/`, `webServer` = `pnpm exec vite preview --port 4174 --strictPort` on the built `dist`, Chromium only.
2. `tests/e2e/plain-a11y.spec.ts`: read the page list from `dist/sitemap.xml` if present, else walk `dist/**/index.html` excluding `archive`, `v1.0`, `v2.0`, `admin`; for each page in a context with `javaScriptEnabled: false`: axe (`@axe-core/playwright`, tags wcag2a, wcag2aa, wcag21aa) has no violations; `<html lang>` set; exactly one `h1`. Plus one keyboard smoke on `/about/`: first Tab focuses the skip link and Enter moves focus to `#main`.
3. `package.json`: script `test:a11y` (`playwright test`); not inside `verify` (it needs a browser). `vitest.config.ts`: exclude `tests/e2e/**`. ESLint must still pass on the new files.
4. `.github/workflows/verify.yml`: after `pnpm verify`, install Chromium (`pnpm exec playwright install --with-deps chromium`) and run `pnpm test:a11y`.
5. Run it locally after `pnpm build`. Fix every violation in `src/plain/**` pages and layout (not `home-page.tsx`, not `render-page.tsx`; list issues there in NOTES), e.g. contrast via token-based classes, link names, landmark structure. Report violation counts before and after.

## Owns

`playwright.config.ts`, `tests/e2e/**`, `package.json`, `pnpm-lock.yaml`, `vitest.config.ts`, `.github/workflows/verify.yml`, `src/plain/**` except `home-page.tsx`, `render-page.tsx`, `mode/`, `seo/`; `docs/foundation/testing.md` or `docs/foundation/toolchain.md` (Playwright installed, how to run).

## Report path

`/private/tmp/claude-502/-Users-long18-Desktop-Projects-long18-github-io/467ff289-5818-487b-8e06-b68f2fbffe61/scratchpad/long18_github_io-1cz.10.txt` — only there, not under docs/. Add METRICS line `- a11y: pass|fail (pages, violations)`.

## Known gaps

- None recorded yet.
