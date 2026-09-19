# Worker brief — long18_github_io-1cz.3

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
- No new packages. Pages are plain React rendered on the server (`react-dom/server`); no hooks that need a browser, no engine imports, no Refine. Read `loadSnapshot` / `ContentSnapshot` in `src/content/snapshot/` and `t()` in `src/i18n/` first. Styling: Tailwind utilities with the tokens. Files ≤ 200 lines; one public component per file.
- Spec (read-only): `/Users/long18/Desktop/Projects/Port/docs/features/fallback-mode/README.md`, decision D22 in `docs/decisions.md` (URL map). Look only: `/Users/long18/Desktop/Projects/Port/prototypes/plain/plain.css`, `profile.html`, `projects/index.html`.

## Bead

`long18_github_io-1cz.3` — Plain shell, home, contact and versions pages

## Goal

1. `src/plain/routes.ts`: the D22 route list as data — `{ id, path(locale) }` for home, about, projects, project(slug), contact, versions — and `localePath(locale, path)` (`/vi` prefix for Vietnamese). Every link in plain pages comes from here.
2. `src/plain/plain-layout.tsx`: `<html>`-free body content: skip link to `#main`, header (name from the profile, nav to every page, a link to the same page in the other language), `<main id="main">`, footer (contact links, earlier versions link). Visible focus styles.
3. `src/plain/home-page.tsx`: statement and role from the profile, featured projects (links to their pages), an FAQ section (`<details>`) including "What if the experience does not start?" pointing to the plain pages.
4. `src/plain/contact-page.tsx` (email + links from the profile) and `src/plain/versions-page.tsx` (links to `/archive/v3/`, `/v2.0/`, `/v1.0/`).
5. `src/i18n/en.json` + `vi.json`: add **every** `plain.*` key the plain site will need, including the ones for the about page (headings: experience, education, skills, present) and the projects pages (index heading, category, engine, team, role, outcome, highlights, links, back to projects) and the Coming soon label (`plain.comingSoon`: "Coming soon" / "Sắp có"). Other workers will reuse them without editing i18n. List new VI strings in NOTES.

## Tests

`tests/plain/*.test.tsx` via `renderToString` with `loadSnapshot('en')` and `('vi')`: one `h1` per page, skip link, nav links match `routes.ts`, the other-language link, FAQ present; `tests/plain/routes.test.ts`. i18n parity test still passes.

## Owns

`src/plain/**` (except about and projects pages), `src/i18n/en.json`, `src/i18n/vi.json`, `tests/plain/**`, `docs/features/fallback-mode/README.md` (status + Known gaps).

## Report path

`/private/tmp/claude-502/-Users-long18-Desktop-Projects-long18-github-io/467ff289-5818-487b-8e06-b68f2fbffe61/scratchpad/long18_github_io-1cz.3.txt` — only there, not under docs/.

## Known gaps

- None recorded yet.
