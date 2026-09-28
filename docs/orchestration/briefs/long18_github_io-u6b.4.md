# Worker brief — long18_github_io-u6b.4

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
- Other workers run at the same time (u6b.1: `src/engine/render/passes/**`, `src/engine/render/shaders/**`, `src/engine/render/grade-config.ts`; u6b.2: `src/engine/render/materials/**`, `src/engine/render/placeholder-lights.ts`, `src/engine/render/scene-director.ts` (environment install only); u6b.3: `src/engine/render/vfx/**`; u6b.5: `src/engine/stages/explore/**`, `src/panels/explore/**`, `src/i18n/*.json` (explore keys)). Touch only what you own. If `pnpm verify` fails only in files you do not own, wait 60 s, rerun once, then report naming them.
- Run `pnpm verify` with a watchdog: `perl -e 'alarm 600; exec @ARGV' pnpm verify`. Lint fails on any warning.
- Specs are in `/Users/long18/Desktop/Projects/Port` (read-only). This repo re-implements them clean and structured: one public thing per file, files under 200 lines, no hardcoded user-facing text, `src/engine/core/**` imports nothing outside core.
- Icons: reuse the app's existing icon (`public/favicon.ico`) if one is ever needed; never draw new ones.
- Package approved (D26): `runeicons-react`, pinned exact. Named imports only; state the bundle delta in NOTES.
- `public/archive/**` changes are approved by the owner for this move only (D29).

## Bead

`long18_github_io-u6b.4` — Interface pass: Rune icons, no-WebGL always plain, first paint, archive move

## Goal

1. Icons (D26, `docs/design/design-system/rules.md` §7): replace text glyphs and hand-drawn control SVGs with Rune icons (outline): HUD sound (`src/hud/dock/hud-sound.tsx`), dock menu button and mark area if it uses an SVG (`src/hud/dock/hud-dock.tsx`), plain offer close (`src/hud/a11y/hud-plain-offer.tsx`), contact dialog close, Explore card close and deck prev/next (`src/panels/**`). Keep labels and 44 px targets. The gate ring SVG stays (it is a progress ring, not an icon).
2. Fallback (Port `/Users/long18/Desktop/Projects/Port/docs/features/fallback-mode/README.md` §1): no WebGL always means plain mode, even with a stored 'experience' choice. Fix `src/plain/mode/choose-mode.ts` order; test.
3. First paint (Port `/Users/long18/Desktop/Projects/Port/docs/features/loader/README.md` §1): `index.html` carries the backdrop gradient (scene dark colour, viewport units) and a static counter sized in `svh` as inline CSS, no script needed; the React loader replaces it. Pre-rendered plain pages must not show the counter (check `scripts/prerender.mjs` output; `scripts/check-prerender.mjs` must still pass).
4. Archive (D29, Port `/Users/long18/Desktop/Projects/Port/docs/features/version-archive/README.md` §1–§3): move `public/v1.0` → `public/archive/v1`, `public/v2.0` → `public/archive/v2` (git mv); add a fixed back link to `/` and `<meta name="robots" content="noindex">` to their HTML; redirects from the old paths (a tiny `index.html` with meta refresh + canonical at `public/v1.0/` and `public/v2.0/`); update `src/plain/versions-page.tsx` links; add a check in `scripts/check-prerender.mjs` (or a new `scripts/check-archive.mjs` wired into verify) that the archive URLs exist in `dist/`.

## Tests

Tests: choose-mode no-WebGL beats stored choice; icons render with labels (renderToString); archive check passes on the build. `pnpm verify` passes; `perl -e 'alarm 420; exec @ARGV' pnpm test:a11y` passes.

## Owns

Files listed above, `package.json`, `pnpm-lock.yaml`, matching tests, `docs/features/fallback-mode/README.md`, `docs/features/version-archive/README.md`, `docs/features/loader/README.md` (first paint row), `docs/assets/manifest.md` (Rune icons row).

## Report path

`/private/tmp/claude-502/-Users-long18-Desktop-Projects-long18-github-io/467ff289-5818-487b-8e06-b68f2fbffe61/scratchpad/long18_github_io-u6b.4.txt` — only there, not under docs/.

## Known gaps

- None recorded yet.
