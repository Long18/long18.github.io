# Worker brief — long18_github_io-kab.31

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
- Other workers run at the same time (kab.30: `src/engine/stages/*/*-config.ts`, `tests/engine/stages/in-frame.test.ts`; kab.32: `src/hud/dock/**`, `src/panels/contact/**`, `src/i18n/*.json`, `src/hud/hud-root.tsx`; kab.33: `src/hud/gate/hud-gate*.tsx`, `src/hud/gate/draw-*.ts`, `src/engine/core/gates/**`, `src/engine/core/engine/**` (gate intents only), `src/engine/audio/attach-audio.ts`). Touch only what you own. If `pnpm verify` fails only in files you do not own, wait 60 s, rerun once, then report naming them.
- Run `pnpm verify` with a watchdog: `perl -e 'alarm 600; exec @ARGV' pnpm verify`. Lint fails on any warning.
- Specs are in `/Users/long18/Desktop/Projects/Port` (read-only). This repo re-implements them clean and structured: one public thing per file, files under 200 lines, no hardcoded user-facing text, `src/engine/core/**` imports nothing outside core.
- Icons: reuse the app's existing icon (`public/favicon.ico`) if one is ever needed; never draw new ones.
- No behaviour change.

## Bead

`long18_github_io-kab.31` — Share one scene-disposal helper across stages

## Goal

`src/engine/stages/player/subjects/track-scene-disposables.ts` and `src/engine/stages/stack/subjects/track-scene-disposables.ts` duplicate the same job. Move one implementation to `src/engine/stages/track-scene-disposables.ts` (traverse an Object3D, track every geometry, material and material texture with the tracker), delete the copies, update importers in every stage folder (grep for similar traverse-and-track code in other stage subjects and use the shared helper there too).

## Tests

`tests/engine/stages/track-scene-disposables.test.ts` (geometry, material array, textures tracked once). Existing tests green. `pnpm verify` passes.

## Owns

`src/engine/stages/track-scene-disposables.ts`, the two removed files, importing subject files (import lines and the replaced traverse blocks only), the new test.

## Report path

`/private/tmp/claude-502/-Users-long18-Desktop-Projects-long18-github-io/467ff289-5818-487b-8e06-b68f2fbffe61/scratchpad/long18_github_io-kab.31.txt` — only there, not under docs/.

## Known gaps

- None recorded yet.
