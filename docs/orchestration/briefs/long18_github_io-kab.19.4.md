# Worker brief — long18_github_io-kab.19.4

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
- Run `pnpm verify` with a watchdog: `perl -e 'alarm 600; exec @ARGV' pnpm verify`. Lint fails on any warning.
- Specs are in `/Users/long18/Desktop/Projects/Port` (read-only). Re-implement them clean and structured: one public thing per file, files under 200 lines, no hardcoded user-facing text, nothing created inside the frame loop, `src/engine/core/**` imports nothing outside core. Match the prototype's numbers exactly.
- Another orchestrator's workers may be editing `src/hud/**`, `src/visitor/**`, `src/plain/visitor/**`, `src/plain/plain-layout.tsx`, `src/plain/routes.ts`, `src/i18n/*.json`. Never touch them. If `pnpm verify` fails only there, say so and judge your own slice by `pnpm exec vitest run <your tests>`, `pnpm exec eslint <your files> --max-warnings 0` and `node scripts/check-file-length.mjs`.
- Shots tool: `/private/tmp/claude-502/-Users-long18--claude-spares-spare-qpSfHG/788f6e35-9727-4ddd-9ca8-bb0340fe7109/scratchpad/shoot-ref.mjs <url> <out.png> <width> <height> <waitMs>` (Playwright, system Chrome, works on `file://` Port pages). Run it under `perl -e 'alarm 90; exec @ARGV'`. Never install browsers.
## Bead

`long18_github_io-kab.19.4` — Framing radius measures the whole stage root, so subjects shrink to specks

## Goal

Bug: `registerAllDirectorSubjectRadii` / `registerDirectorSubjectRadius` (`src/engine/render/scene-director-subject-radius.ts`) measure each stage's whole root, backdrops included, so the radius is huge and the framed camera sits far away. Evidence: `evidence/fidelity/stage-1-player-1280x800-pair.png` (Port left: hands over a painted dawn; v4 right: two specks) and `stage-3-stack-1280x800-pair.png` (Port: golden tunnel and island props; v4: empty). Port `fit()` (`/Users/long18/Desktop/Projects/Port/prototypes/layers/10-scene/scene.js`) wraps ONLY the subject assembly; backdrops, sky, clouds, particles and the tunnel are not part of it, and subjects with their own `view` skip framing.

1. Failing test first: a stage whose root holds a small subject plus a large backdrop must frame by the subject's radius.
2. The stage contract names its framed subject: optional `subject?: () => Object3D` (or the radius) on `StageView` in `src/engine/stages/stage-view.ts`; each stage view returns exactly the group Port would `fit()` (compare with `prototypes/layers/10-scene/subjects/*.js` per stage). Measure once after build, never per frame. A stage without a subject does not frame.
3. Stage 3's tunnel and Stage 4's fly-down keep `frameSubject: false` behaviour as Port's `view` subjects.
4. Stage 0 too: bead kab.19.3 posed the clay hand with Port's visible-height formula, but the hand is still not visible in v4 shots (`v4-gate-1280-kab19.3.png` in the shots folder). Check whether that is the same oversized radius; if the hand mesh is not in the frame because nothing drives the gate rise while the page idles in a shot, report that in NOTES instead of patching the shot.
5. Acceptance by shots: run `node scripts/fidelity-shots.mjs` (see `docs/operations/fidelity.md`, watchdog 300 s) and compare the Stage 1–5 pairs at both sizes: the subject must be the size and place Port shows (±10%). Report per stage: matches / still differs (what). Do not fix colours, backdrops or HUD in this bead; list them in NOTES.

## Owns

`src/engine/render/scene-director-subject-radius.ts`, `src/engine/camera/subject-radius.ts`, `src/engine/stages/stage-view.ts`, the `subject` accessor lines in each `src/engine/stages/*/*-view.ts`, matching tests, `docs/features/camera/README.md`.

## Report path

`/private/tmp/claude-502/-Users-long18--claude-spares-spare-qpSfHG/788f6e35-9727-4ddd-9ca8-bb0340fe7109/scratchpad/long18_github_io-kab.19.4.txt` — only there, not under docs/.

## Known gaps

- None recorded yet.
