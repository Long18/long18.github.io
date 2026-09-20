# Worker brief — long18_github_io-kab.5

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
- Other workers run at the same time (kab.4: `supabase/seed.sql`, `src/content/snapshot/fixture.ts`, `src/content/stage-copy.ts`; kab.6: `src/engine/camera/**`; kab.7: `src/engine/stages/press-start/**`; kab.8: `src/engine/stages/player/**`; kab.9: `scripts/check-file-length.mjs`, `package.json` verify script). Touch only what you own. If `pnpm verify` fails only in files you do not own, wait 60 s, rerun once, then report naming them.
- Run `pnpm verify` with a watchdog: `perl -e 'alarm 600; exec @ARGV' pnpm verify`. Lint fails on any warning.
- Specs are in `/Users/long18/Desktop/Projects/Port` (read-only). This repo re-implements them clean and structured: one public thing per file, files under 200 lines, no hardcoded user-facing text, `src/engine/core/**` imports nothing outside core.
- Icons: reuse the app's existing icon (`public/favicon.ico`) if one is ever needed; never draw new ones.
- No new packages. Read-only rule: the director reads core snapshot state and draws; it never decides which stage is active.

## Bead

`long18_github_io-kab.5` — Scene director: prebuild stage views, swap subjects, pass scroll speed

## Goal

Spec: `/Users/long18/Desktop/Projects/Port/docs/features/stages/README.md` §6 (one page; everything ready before needed; swap: old subject shrinks away in 0.35 s, new grows in over 0.7 s; backdrop crossfade 0.6 s; framing eases ~0.45 s), `/Users/long18/Desktop/Projects/Port/docs/features/engine/README.md` §1–§2.
1. Core: pass smoothed scroll speed to segments: timeline `update(dt)` → `update(dt, speed)` using `scroll.speed`; `src/engine/stages/stage-segment.ts` forwards it to the view (today it passes 0). Update core tests.
2. `src/engine/stages/stage-registry.ts`: `stageViewFactories: Record<string, () => StageView<StageContext>>`, empty for now (the orchestrator adds stages), plus `viewFor(stageId)` returning undefined when none.
3. `src/engine/render/scene-director.ts`: owns one `Scene`, one `PerspectiveCamera`, a `Group` root per stage; `build()` creates a `StageContext` per registered view (palette read once from tokens via a small `src/engine/render/read-palette.ts`; tracker per stage) and awaits every `view.build` before reporting ready — register each as a `stage:<id>` loading group (`loadAsset` group API in `src/engine/core/loading`). `frame(snapshot, dt)`: shows the active stage root, runs the swap scale tween (timings in `src/engine/render/scene-director-config.ts`), renders via the host. Background colour follows `sceneTone` (ink/paper) with a 0.6 s crossfade. `dispose()` tears everything down.
4. `src/app.tsx`: build segments with `toStageSegment(stage, viewFor(stage.id))`, create the director after the renderer host, render through it each frame. Keep `src/app.tsx` under 200 lines (move setup into `src/engine/render/` helpers if needed).
5. Update `docs/features/rendering/README.md` status table (director built).

## Tests

`tests/engine/render/scene-director.test.ts` with fake views and a fake host: build awaits all views and marks their loading groups done; only the active root is visible after the swap completes; swap tween timings; dispose releases each tracker; speed reaches `view.update`. Core tests for speed forwarding. `pnpm verify` passes; `perl -e 'alarm 360; exec @ARGV' pnpm test:a11y` passes.

## Owns

`src/engine/render/scene-director*.ts`, `src/engine/render/read-palette.ts`, `src/engine/stages/stage-registry.ts`, `src/engine/stages/stage-segment.ts`, `src/engine/core/timeline/**`, `src/engine/core/engine/**` (speed only), `src/app.tsx`, matching tests, `docs/features/rendering/README.md`.

## Report path

`/private/tmp/claude-502/-Users-long18-Desktop-Projects-long18-github-io/467ff289-5818-487b-8e06-b68f2fbffe61/scratchpad/long18_github_io-kab.5.txt` — only there, not under docs/.

## Known gaps

- None recorded yet.
