# Worker brief — long18_github_io-u6b.5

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
- Other workers run at the same time (u6b.1: `src/engine/render/passes/**`, `src/engine/render/shaders/**`, `src/engine/render/grade-config.ts`; u6b.2: `src/engine/render/materials/**`, `src/engine/render/placeholder-lights.ts`, `src/engine/render/scene-director.ts` (environment install only); u6b.3: `src/engine/render/vfx/**`; u6b.4: `src/hud/**` icon markup, `src/panels/**` close/prev/next buttons, `src/plain/mode/choose-mode.ts`, `index.html`, `public/v1.0`, `public/v2.0`, `public/archive/**`, `src/plain/versions-page.tsx`, `package.json`). Touch only what you own. If `pnpm verify` fails only in files you do not own, wait 60 s, rerun once, then report naming them.
- Run `pnpm verify` with a watchdog: `perl -e 'alarm 600; exec @ARGV' pnpm verify`. Lint fails on any warning.
- Specs are in `/Users/long18/Desktop/Projects/Port` (read-only). This repo re-implements them clean and structured: one public thing per file, files under 200 lines, no hardcoded user-facing text, `src/engine/core/**` imports nothing outside core.
- Icons: reuse the app's existing icon (`public/favicon.ico`) if one is ever needed; never draw new ones.
- **Port, do not reinvent.** The prototype is tuned and approved; read its code and carry its structure, numbers, shaders and timings into clean TypeScript modules under the v4 architecture (one public thing per file, ≤ 200 lines, config objects with a `low` tier block, nothing allocated per frame, everything disposable). Where v4 already has a module for the job, extend it instead of adding a parallel one.
- `src/engine/core/**` stays pure; render code reads the snapshot only.
- No new packages. Every string in en + vi.

## Bead

`long18_github_io-u6b.5` — Explore as the pannable map with a List switch

## Goal

Decision D27: Stage 5 is Port W40's map, with a List switch to the existing Grid/Deck (`src/panels/explore/**`, Port D35). Source: `/Users/long18/Desktop/Projects/Port/prototypes/shared/explore.js` (all of it), `/Users/long18/Desktop/Projects/Port/prototypes/screens/stage-5-explore.html`, `/Users/long18/Desktop/Projects/Port/prototypes/layers/10-scene/subjects/map.js`; spec `/Users/long18/Desktop/Projects/Port/docs/features/stages/05-explore.md` §3–§4.
1. Map interaction in `src/engine/stages/explore/`: drag pan with inertia `exp(−5dt)`, joystick and WASD at 6 units/s, wheel zoom 6.7% per 100 within half-height 2.5–5, a plus-shaped pad (+ / − / previous / next), hover name label (DOM, positioned from the scene), marker click opens a card fitted beside its marker (404 px, 24 px offset), "Open the project" flight; entry ease from Stage 4's framing over 2.4 s; headline fades after 2.5 s; wheel ignored for the first 1 s. Interaction is active only while Explore is the current stage; the story scroll is not captured otherwise.
2. Panels: the map card (`src/panels/explore/explore-map-card.tsx`) reuses the quick-look content; a List switch (button with `aria-pressed`) swaps to the existing grid/deck; keyboard users can reach every project through the list.
3. Keep `src/engine/stages/explore/*` files ≤ 200 lines; input handlers attach/detach with the stage.

## Tests

Unit tests: inertia decay, zoom clamp, WASD speed, card fit beside a marker near each screen edge, entry ease timing, wheel ignored for 1 s; panel test for the List switch. `pnpm verify` passes; `perl -e 'alarm 420; exec @ARGV' pnpm test:a11y` passes (the e2e smoke expects the Explore grid after a jump — keep the grid reachable, update the smoke only if the List switch needs one click, without weakening it).

## Owns

`src/engine/stages/explore/**`, `src/panels/explore/**`, `src/i18n/en.json`, `src/i18n/vi.json`, `tests/engine/stages/explore/**`, `tests/panels/explore/**`, `tests/e2e/experience-smoke.spec.ts` (Explore step only), `docs/features/projects/README.md` (Explore section).

## Report path

`/private/tmp/claude-502/-Users-long18-Desktop-Projects-long18-github-io/467ff289-5818-487b-8e06-b68f2fbffe61/scratchpad/long18_github_io-u6b.5.txt` — only there, not under docs/.

## Known gaps

- None recorded yet.
