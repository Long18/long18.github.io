# Worker brief — long18_github_io-kab.17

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
- Other workers run at the same time (kab.16: `src/engine/render/passes/**`, `src/engine/render/scene-director*.ts`, `src/engine/render/renderer-host.ts`; kab.18: `src/panels/explore/**`, `src/panels/stage-panels.tsx` (explore slot only), `src/i18n/*.json`). Touch only what you own. If `pnpm verify` fails only in files you do not own, wait 60 s, rerun once, then report naming them.
- Run `pnpm verify` with a watchdog: `perl -e 'alarm 600; exec @ARGV' pnpm verify`. Lint fails on any warning.
- Specs are in `/Users/long18/Desktop/Projects/Port` (read-only). This repo re-implements them clean and structured: one public thing per file, files under 200 lines, no hardcoded user-facing text, `src/engine/core/**` imports nothing outside core.
- Icons: reuse the app's existing icon (`public/favicon.ico`) if one is ever needed; never draw new ones.
- No new packages.

## Bead

`long18_github_io-kab.17` — Stages read their records from the content snapshot

## Goal

Today `src/engine/stages/stage-registry.ts` creates Stage 2–5 views with their built-in placeholder data (marked `shortcut:`). Each view takes optional data: `createShippedView(data)`, `createStackView(data)`, `createTimelineView(data)`, `createExploreView(data)` — read each view file for its data type.
1. `src/engine/stages/stage-data.ts` (pure): from a content snapshot (`loadSnapshot` as the plain pages use it, locale `en` for anything the scene needs; words stay DOM) build each view's data: shipped ← `stageRefs(snapshot, 'shipped', 'featured')` resolved to projects; stack ← `stageRefs(..., 'stack', 'coins')` resolved to skills; timeline ← `stageRefs(..., 'timeline', 'entries')` resolved to experience; explore ← all published projects. Use `src/content/stage-copy.ts`.
2. Registry: factories take the snapshot (`stageViewFactories: Record<string, (snapshot) => StageView<StageContext>>`); remove the `shortcut:` comment.
3. `src/engine/render/attach-scene-runtime.ts`: load the snapshot once and pass it to the director/registry.
4. Keep scenes free of user-facing words.

## Tests

`tests/engine/stages/stage-data.test.ts` with the fixture snapshot: each stage gets the records in order; missing refs are skipped; explore gets every project. Registry test that each stage id has a factory. `pnpm verify` passes.

## Owns

`src/engine/stages/stage-registry.ts`, `src/engine/stages/stage-data.ts`, `src/engine/render/attach-scene-runtime.ts`, matching tests.

## Report path

`/private/tmp/claude-502/-Users-long18-Desktop-Projects-long18-github-io/467ff289-5818-487b-8e06-b68f2fbffe61/scratchpad/long18_github_io-kab.17.txt` — only there, not under docs/.

## Known gaps

- None recorded yet.
