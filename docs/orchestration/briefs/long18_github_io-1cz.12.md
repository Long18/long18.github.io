# Worker brief — long18_github_io-1cz.12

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
- One other worker runs at the same time (locale in URL: `src/hud/hud-root.tsx`, `src/i18n/locale-*.ts`, `docs/features/i18n/`). Touch only what you own. If `pnpm verify` fails only in files you do not own, wait 60 s, rerun once, then report naming them.
- Run `pnpm verify` and any other long command with a watchdog: `perl -e 'alarm 600; exec @ARGV' pnpm verify`.
- No new packages. Derive PNGs with macOS `sips` (installed); no ImageMagick, no downloads.
- Do not draw a new icon, and do not use a letter as the mark. The only source image is `public/favicon.ico` (256px; `public/assets/logo.ico` is the same file).

## Bead

`long18_github_io-1cz.12` — Use the existing app icon for favicon, marks and social preview

## Goal

1. Derive from `public/favicon.ico` with `sips -s format png -z N N`: `public/icons/icon-192.png`, `icon-512.png`, `apple-touch-icon.png` (180). Upscaling 256→512 is accepted; note it in Known gaps.
2. `index.html`: `<link rel="icon" href="/favicon.ico" sizes="any">`, `<link rel="apple-touch-icon" href="/icons/apple-touch-icon.png">`, `<link rel="manifest" href="/manifest.json">`. Check `scripts/prerender.mjs` keeps them in every pre-rendered page (it only strips description/canonical/alternate/og/theme-color).
3. `scripts/prerender.mjs` head block: `og:image` = `${SITE_ORIGIN}/icons/icon-512.png` (use the existing site origin helper; put the path in `src/plain/seo/open-graph.ts` as `og.image`) plus `og:image:alt` from the profile name. Extend the open-graph unit test.
4. `public/manifest.json`: rewrite for v4: name/short_name from the existing values, `start_url` `/`, icons = the two derived PNGs (`purpose: "any"`), drop the shortcuts and screenshots (files do not exist), keep colours from `src/styles/tokens.css` (`--color-ink` background, `--color-accent` theme).
5. HUD dock mark (`src/hud/dock/hud-dock.tsx`): replace the letter `L` with `<img src="/favicon.ico" alt="" width=".." height="..">` inside the existing link (aria-label stays), sized to fit the control.
6. Admin top bar (`src/admin/admin-top-bar.tsx`, `src/admin/admin-text.ts`): same image instead of `brandMark: 'L'`; remove the `brandMark` text key.
7. `docs/assets/manifest.md`: one row for the owner's icon (`public/favicon.ico`, `public/assets/logo.ico`, `public/icons/*`), licence "Owner's own mark", use list.

## Tests

Open-graph unit test covers `image`; existing dock and admin tests still pass (update any that asserted the letter). `pnpm verify` passes.

## Owns

`public/icons/**`, `public/manifest.json`, `index.html`, `scripts/prerender.mjs` (head block only), `src/plain/seo/open-graph.ts`, its test, `src/hud/dock/hud-dock.tsx`, its test, `src/admin/admin-top-bar.tsx`, `src/admin/admin-text.ts`, admin tests that mention the mark, `docs/assets/manifest.md`, `docs/features/hud/README.md` (one line on the mark).

## Report path

`/private/tmp/claude-502/-Users-long18-Desktop-Projects-long18-github-io/467ff289-5818-487b-8e06-b68f2fbffe61/scratchpad/long18_github_io-1cz.12.txt` — only there, not under docs/.

## Known gaps

- None recorded yet.
