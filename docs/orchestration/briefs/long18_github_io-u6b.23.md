# Worker brief — long18_github_io-u6b.23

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

`long18_github_io-u6b.23` — Fidelity shots: Port screens beside v4 stages at two sizes

## Goal

1. `scripts/fidelity-shots.mjs`: for each pair in a small table (Port `prototypes/screens/<name>.html` ↔ the v4 state that should match: gate ↔ Stage 0; stage-1-player … stage-5-explore ↔ Stages 1–5; stage-end-gate, stage-jump, loader, menu-open, contact-dialog ↔ the matching v4 state), capture both at 1280×800 and 375×812 into `evidence/fidelity/<name>-<w>x<h>-{port,v4}.png` plus one side-by-side PNG per pair if it can be done with Playwright alone (e.g. a page that shows both images). Port pages load from `file://` with `--allow-file-access-from-files`; v4 from `http://localhost:5173/?experience` (already running; never start a server). Reach v4 stages by driving the UI as a visitor would (hold Space or the hold button to pass the gate, then wheel/keys or the ruler jump) — do not change app code. Wait for each scene to settle (≥ 4 s). Each command under a watchdog; the whole run ≤ 5 minutes.
2. `evidence/` goes in `.gitignore`. Do not commit images.
3. `docs/operations/fidelity.md` (new; add it to the operations index if there is one): what the script does, how to run it, the pair table. `node scripts/check-docs.mjs` passes.
4. Run it once and list, per pair, the 3 biggest visible differences you see in the images (layout, size, colour, missing element) in the report NOTES — facts only, one line each. This list is the main output.

## Owns

`scripts/fidelity-shots.mjs` (new), `.gitignore` (one line), `docs/operations/fidelity.md` (new), the operations index row.

## Report path

`/private/tmp/claude-502/-Users-long18--claude-spares-spare-qpSfHG/788f6e35-9727-4ddd-9ca8-bb0340fe7109/scratchpad/long18_github_io-u6b.23.txt` — only there, not under docs/.

## Known gaps

- None recorded yet.
