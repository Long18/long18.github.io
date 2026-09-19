# Worker brief — long18_github_io-0dj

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
- One other worker runs at the same time (app icon: `index.html`, `public/**`, `scripts/prerender.mjs`, `src/plain/seo/open-graph.ts`, `src/hud/dock/hud-dock.tsx`, `src/admin/**`). Touch only what you own. If `pnpm verify` fails only in files you do not own, wait 60 s, rerun once, then report naming them.
- Run `pnpm verify` and any other long command with a watchdog: `perl -e 'alarm 600; exec @ARGV' pnpm verify`.
- No new packages. Spec (read-only): `/Users/long18/Desktop/Projects/Port/docs/features/i18n/README.md` §2. Pre-rendered pages already carry `hreflang` links; do not touch `scripts/prerender.mjs`.

## Bead

`long18_github_io-0dj` — Locale in URL and remembered

## Goal

Today `src/hud/hud-root.tsx` picks the locale from `navigator.language` only (marked `shortcut:`). Replace it:
1. `src/i18n/locale-from-path.ts` (pure): `localeFromPath(pathname)` → `'vi'` for `/vi` and `/vi/...`, else `'en'`; `pathForLocale(pathname, locale)` swaps the `/vi` prefix (keeps the rest, keeps a trailing slash).
2. `src/i18n/locale-storage.ts`: read/write the explicit choice in `localStorage` key `portfolio.locale`, every access in try/catch (same shape as `src/plain/mode/mode-storage.ts`).
3. `src/i18n/initial-locale.ts` (pure): `initialLocale({ pathname, stored, browserLanguage })` → `{ locale, redirectPath | null }`. On `/` with no stored choice and a `vi*` browser language → `vi` with redirect `/vi/`; a stored choice that differs from the path → that locale with a redirect; otherwise the path locale and no redirect.
4. `src/hud/hud-root.tsx`: use `initialLocale` once (apply a redirect with `history.replaceState`, keeping `location.search`); on language change: store the choice, `history.replaceState` to `pathForLocale(...)` (no reload, so stage and progress stay), set `document.documentElement.lang`. Remove the `shortcut:` comment.
5. Plain pages: clicking the existing language link in `src/plain/plain-layout.tsx` is a normal navigation; also store the choice there with a tiny inline handler only if it needs no JS bundle change — otherwise leave it and write it in Known gaps.

## Tests

`tests/i18n/locale-from-path.test.ts`, `tests/i18n/initial-locale.test.ts` (every branch), `tests/i18n/locale-storage.test.ts` with a throwing `localStorage` stub; a HUD test that switching language calls `replaceState` and keeps the store snapshot (progress unchanged). `pnpm verify` passes.

## Owns

`src/i18n/locale-*.ts`, `src/i18n/initial-locale.ts`, `src/hud/hud-root.tsx`, `src/plain/plain-layout.tsx` (only if step 5 applies), `tests/i18n/**`, a HUD root test, `docs/features/i18n/README.md`.

## Report path

`/private/tmp/claude-502/-Users-long18-Desktop-Projects-long18-github-io/467ff289-5818-487b-8e06-b68f2fbffe61/scratchpad/long18_github_io-0dj.txt` — only there, not under docs/.

## Known gaps

- None recorded yet.
