# Worker brief — long18_github_io-kab.36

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
- Other workers run at the same time (kab.34: `src/engine/render/attach-scene-runtime.ts`, `src/engine/render/quality-follow.ts`, `src/engine/core/engine/**` (one new intent), `src/engine/stages/timeline/**`; kab.35: `src/hud/gate/**` except `hud-gate-draw.tsx`, `src/hud/hud-root.tsx`; kab.37: `src/engine/render/subject-touch*.ts`, `src/engine/render/attach-subject-touch.ts`, `src/engine/render/subject-keyboard.ts`, `src/i18n/*.json`). Touch only what you own. If `pnpm verify` fails only in files you do not own, wait 60 s, rerun once, then report naming them.
- Run `pnpm verify` with a watchdog: `perl -e 'alarm 600; exec @ARGV' pnpm verify`. Lint fails on any warning.
- Specs are in `/Users/long18/Desktop/Projects/Port` (read-only). This repo re-implements them clean and structured: one public thing per file, files under 200 lines, no hardcoded user-facing text, `src/engine/core/**` imports nothing outside core.
- Icons: reuse the app's existing icon (`public/favicon.ico`) if one is ever needed; never draw new ones.
- No new packages.

## Bead

`long18_github_io-kab.36` — Stack coin sounds follow the real chip count

## Goal

`src/engine/audio/audio-events.ts` fires Stack `coin` one-shots against `DEFAULT_STACK_CHIP_TOTAL` (8). Use the real count: the number of Stack coin refs from the content snapshot (`stageRefs(snapshot, 'stack', 'coins')` in `src/content/stage-copy.ts`), passed into the audio director at creation (`attach-audio.ts` gets the snapshot the same way `src/engine/render/attach-scene-runtime.ts` does with `loadSnapshot('en')`), and the chip beat windows from the Stack config (`src/engine/stages/stack/stack-config.ts`, read-only). Remove the constant.

## Tests

Events test: coin fires once per chip window crossing for N = 3 and N = 12; none when N = 0. `pnpm verify` passes.

## Owns

`src/engine/audio/audio-events.ts`, `audio-director.ts`, `attach-audio.ts`, `tests/engine/audio/director/**`.

## Report path

`/private/tmp/claude-502/-Users-long18-Desktop-Projects-long18-github-io/467ff289-5818-487b-8e06-b68f2fbffe61/scratchpad/long18_github_io-kab.36.txt` — only there, not under docs/.

## Known gaps

- None recorded yet.
