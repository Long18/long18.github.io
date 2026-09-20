# Worker brief — long18_github_io-kab.15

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
- Other workers run at the same time (kab.10: `src/engine/render/scene-director*.ts`, `src/engine/stages/stage-view.ts`, `src/engine/stages/press-start/press-start-config.ts`, `src/engine/stages/player/player-config.ts`, `src/engine/input/**`; kab.11: `src/engine/stages/shipped/**`; kab.12: `src/engine/stages/stack/**`; kab.13: `src/engine/stages/timeline/**`; kab.14: `src/engine/stages/explore/**`). Touch only what you own. If `pnpm verify` fails only in files you do not own, wait 60 s, rerun once, then report naming them.
- Run `pnpm verify` with a watchdog: `perl -e 'alarm 600; exec @ARGV' pnpm verify`. Lint fails on any warning.
- Specs are in `/Users/long18/Desktop/Projects/Port` (read-only). This repo re-implements them clean and structured: one public thing per file, files under 200 lines, no hardcoded user-facing text, `src/engine/core/**` imports nothing outside core.
- Icons: reuse the app's existing icon (`public/favicon.ico`) if one is ever needed; never draw new ones.
- No new packages. Panels read the store snapshot and content only; never import `three` or the renderer.

## Bead

`long18_github_io-kab.15` — Stage text panels: headline, subtitle and card per stage

## Goal

Spec: `/Users/long18/Desktop/Projects/Port/docs/features/stages/README.md` §5 (text and cards are triggered, not scrubbed: crossing a beat's start brings it in with `--duration-arrive` ease-out, crossing its end sends it out in `--duration-slow`), each `/Users/long18/Desktop/Projects/Port/docs/features/stages/0*-*.md` §2 (fields) and §4 (when each text appears), §3 (anchor: headline top-left / card bottom-left etc.). Copy: `src/content/stage-copy.ts` `stageCopy(snapshot, locale, stageId)`; snapshot via `loadSnapshot` as the plain pages use it.
1. `src/panels/stage-text-beats.ts` (pure data): per stage, which fields show in which local-progress window and where (anchor), from each spec §4.
2. `src/panels/use-triggered.ts`: hook that turns (localProgress, window) into `in | out` with hysteresis so text does not flicker at the edge.
3. `src/panels/stage-panels.tsx` + one component per kind (`stage-headline.tsx`, `stage-card.tsx`): render the active stage's text as selectable DOM over the canvas, anchored per spec, tone-aware colours (`.hud[data-tone]` tokens or the same tokens), under reduced motion appear instantly. Stage 2 lists the featured project titles; Stage 3 lists the coin skills as chips; Stage 4 the timeline entries with the current one marked; Stage 5 a short intro (the Explore grid/deck UI is a later bead).
4. `src/app.tsx`: mount `<StagePanels store={store} locale={...} />` next to `HudRoot` (read the locale with `initialLocale` like HudRoot does and listen to `document.documentElement.lang` changes via a MutationObserver). Keep `src/app.tsx` under 200 lines.
5. Make sure nothing covers HUD controls (top row, hint, dock, gate); state chosen positions at 375px and 1280px in NOTES.

## Tests

`tests/panels/`: beats data matches stage ids; triggered hook hysteresis; panels render the right fields for a given stage/progress in both locales (renderToString). `pnpm verify` passes and `perl -e 'alarm 360; exec @ARGV' pnpm test:a11y` passes.

## Owns

`src/panels/**`, `src/app.tsx`, `src/i18n/en.json`, `src/i18n/vi.json` (only if a label is missing), `tests/panels/**`, `docs/features/stages/README.md` (panels section only).

## Report path

`/private/tmp/claude-502/-Users-long18-Desktop-Projects-long18-github-io/467ff289-5818-487b-8e06-b68f2fbffe61/scratchpad/long18_github_io-kab.15.txt` — only there, not under docs/.

## Known gaps

- None recorded yet.
