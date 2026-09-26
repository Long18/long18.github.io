# Worker brief — long18_github_io-kab.33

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
- Other workers run at the same time (kab.30: `src/engine/stages/*/*-config.ts`, `tests/engine/stages/in-frame.test.ts`; kab.31: `src/engine/stages/track-scene-disposables.ts`, `src/engine/stages/{player,stack}/subjects/track-scene-disposables.ts` and their importers; kab.32: `src/hud/dock/**`, `src/panels/contact/**`, `src/i18n/*.json`, `src/hud/hud-root.tsx`). Touch only what you own. If `pnpm verify` fails only in files you do not own, wait 60 s, rerun once, then report naming them.
- Run `pnpm verify` with a watchdog: `perl -e 'alarm 600; exec @ARGV' pnpm verify`. Lint fails on any warning.
- Specs are in `/Users/long18/Desktop/Projects/Port` (read-only). This repo re-implements them clean and structured: one public thing per file, files under 200 lines, no hardcoded user-facing text, `src/engine/core/**` imports nothing outside core.
- Icons: reuse the app's existing icon (`public/favicon.ico`) if one is ever needed; never draw new ones.
- No new packages. The stroke rule is pure TypeScript in core (no DOM); the HUD collects pointer samples and sends intents.

## Bead

`long18_github_io-kab.33` — Drawn circle gesture on the opening gate

## Goal

Spec: `/Users/long18/Desktop/Projects/Port/docs/features/stages/00-press-start.md` (Gate section: draw a circle with pointer or touch — min samples, winding, radius spread, closed chord; hold stays available; the ring answers at 90% of the winding; idle tip), thresholds in `/Users/long18/Desktop/Projects/Port/docs/research/reference-site/loader.md` §3, `/Users/long18/Desktop/Projects/Port/docs/features/engine/README.md` Known gaps (no gate kind for the drawn gesture yet: design it as an intent `strokeSample(x, y, t)` / `strokeEnd()` and a gate acceptance that completes the opening gate like a finished hold).
1. Core `src/engine/core/gates/circle-stroke.ts` (pure): accumulate samples, compute winding, radius spread, chord closure; `progress()` (winding share) and `accepted()`; thresholds in a config.
2. Engine: new intents (`strokeSample`, `strokeEnd`) in the snapshot/intent types; the opening gate completes when a stroke is accepted; snapshot exposes `gate.strokeProgress` for the ring.
3. HUD `src/hud/gate/hud-gate-draw.tsx`: pointer/touch capture over the gate area (only on the opening gate), sends samples; ring shows stroke progress and answers at 90%. Keyboard path remains the hold.
4. Audio: in `src/engine/audio/attach-audio.ts`, drive the drawing loop speed from stroke samples and play `loader` on acceptance (voices exist in `src/engine/audio/voices/`).
5. Update `docs/features/engine/README.md` (remove the Known gap); the HUD README belongs to another worker, so list the gate change in NOTES.

## Tests

Core tests: a sampled circle is accepted; a line, a half circle and a scribble are not; progress monotonic for a circle; thresholds from config. Engine test: accepted stroke completes the opening gate. HUD helper tests for sample normalisation. `pnpm verify` passes.

## Owns

`src/engine/core/gates/**`, `src/engine/core/engine/**` (intents and gate wiring), `src/hud/gate/hud-gate*.tsx`, `src/hud/gate/draw-*.ts`, `src/engine/audio/attach-audio.ts`, matching tests, `docs/features/engine/README.md`.

## Report path

`/private/tmp/claude-502/-Users-long18-Desktop-Projects-long18-github-io/467ff289-5818-487b-8e06-b68f2fbffe61/scratchpad/long18_github_io-kab.33.txt` — only there, not under docs/.

## Known gaps

- None recorded yet.
