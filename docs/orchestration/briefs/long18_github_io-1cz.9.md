# Worker brief — long18_github_io-1cz.9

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
- No new packages. Spec (read-only): `/Users/long18/Desktop/Projects/Port/docs/operations/seo.md`, decision D22. Site origin `https://long18.github.io`.

## Bead

`long18_github_io-1cz.9` — SEO files: sitemap, robots, JSON-LD, llms.txt, social meta

## Goal

1. `src/plain/seo/` (pure, tested): `personJsonLd(snapshot)`, `projectJsonLd(project, snapshot)` (`VideoGame` when the category slug is `game`, else `CreativeWork`), `faqJsonLd(items)`, `sitemapXml(pages)` (every pre-rendered page with `xhtml:link` alternates), `robotsTxt()` (allow all, disallow `/admin` and `/archive`, sitemap URL), `llmsTxt(snapshotEn)` (who, what, links to the main pages).
2. `src/plain/render-page.tsx` returns JSON-LD per page (Person on home and about, project schema on project pages, FAQPage on home) plus Open Graph fields (`og:title`, `og:description`, `og:url`, `og:locale`, `og:type`).
3. `scripts/prerender.mjs`: injects `<script type="application/ld+json">`, Open Graph and `<meta name="theme-color">` (from the backdrop token value) into each page; writes `dist/sitemap.xml`, `dist/robots.txt`, `dist/llms.txt`. No social image yet (record as a gap).
4. Extend `scripts/check-prerender.mjs`: the three files exist, JSON-LD parses on every page.

## Tests

`tests/plain/seo.test.ts` with the fixture snapshot: JSON-LD shapes, sitemap alternates, robots disallows, llms content.

## Owns

`src/plain/seo/**`, `src/plain/render-page.tsx`, `scripts/prerender.mjs`, `scripts/check-prerender.mjs`, `tests/plain/seo.test.ts`, `tests/plain/render-page.test.tsx`, `docs/operations/seo.md` (status + Known gaps).

## Report path

`/private/tmp/claude-502/-Users-long18-Desktop-Projects-long18-github-io/467ff289-5818-487b-8e06-b68f2fbffe61/scratchpad/long18_github_io-1cz.9.txt` — only there, not under docs/.

## Known gaps

- None recorded yet.
