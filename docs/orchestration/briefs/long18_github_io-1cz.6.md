# Worker brief — long18_github_io-1cz.6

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
- No new packages. Follow the pattern of `scripts/build-content-snapshot.mjs` (Vite `createServer({ server: { middlewareMode: true }, appType: 'custom' })` + `ssrLoadModule`). Files ≤ 200 lines.
- Spec (read-only): decision D22 in `docs/decisions.md`, `/Users/long18/Desktop/Projects/Port/docs/operations/seo.md` §1–§2, `/Users/long18/Desktop/Projects/Port/docs/features/i18n/README.md` §2.

## Bead

`long18_github_io-1cz.6` — Pre-render script for every plain page and locale

## Goal

1. `src/plain/render-page.tsx`: `listPages(snapshotEn)` → every D22 route × locale (home, about, projects, each published project slug, contact, versions; `en` and `vi`) as `{ routeId, locale, path, slug? }`; `renderPage(page, snapshot)` → `{ html, title, description }` using the existing plain page components (`react-dom/server` `renderToString`). Title/description from the snapshot and `plain.*` keys (add none; list any missing in NOTES).
2. `scripts/prerender.mjs` (runs after `vite build`): reads `dist/index.html` as the template, loads the snapshot for both locales via `loadSnapshot`, and for each page writes `dist/<path>/index.html` (`/` → `dist/index.html`, `/vi/` → `dist/vi/index.html`, `/projects/<slug>/` …) with: `<html lang>`, `<title>`, `<meta name="description">`, `<link rel="canonical">` on `https://long18.github.io`, `hreflang` alternates (en, vi, x-default), and the markup inside `<div id="root" data-plain="<routeId>">`. Prints the page count.
3. `package.json` `build`: `vite build && node scripts/spa-fallback.mjs && node scripts/prerender.mjs` (the SPA fallback keeps copying the untouched template to `404.html` for `/admin` deep links).
4. `src/main.tsx`: if `#root` has `data-plain` and the path is not `/` or `/vi/`, do not mount React at all (the plain page stays as served). `/` and `/vi/` keep mounting the experience as today (bead 1cz.7 adds the real mode choice). `/admin` unchanged.
5. `scripts/check-prerender.mjs`, appended to `verify` after the admin split check: every expected file exists, has one `<h1>`, the right `lang`, a canonical and hreflang links, and non-empty `#root`.

## Tests

`tests/plain/render-page.test.tsx` with the fixture snapshot: `listPages` covers every route × locale and published slug; `renderPage` returns an h1 and the localized title. `pnpm verify` (which builds and runs the check). Report the page count and `ls dist/vi dist/projects | head`.

## Owns

`src/plain/render-page.tsx`, `scripts/prerender.mjs`, `scripts/check-prerender.mjs`, `src/main.tsx`, `package.json` (scripts only), `tests/plain/render-page.test.tsx`, `docs/features/fallback-mode/README.md` (status + Known gaps).

## Report path

`/private/tmp/claude-502/-Users-long18-Desktop-Projects-long18-github-io/467ff289-5818-487b-8e06-b68f2fbffe61/scratchpad/long18_github_io-1cz.6.txt` — only there, not under docs/.

## Known gaps

- None recorded yet.
