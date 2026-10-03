# Worker brief — long18_github_io-u6b.21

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
- Other workers run at the same time: this wave (framing: `src/engine/camera/**`, `src/engine/render/scene-director*`, `src/panels/stage-panel-slots.tsx`; project media: `src/plain/project/**`; docs drift: `docs/README.md`, docs/features/{stages,hud,i18n}) and another orchestrator's wave (`src/analytics/**`, `src/panels/consent/**`, `src/hud/**`, `src/plain/plain-layout.tsx`, `src/main.tsx`, `src/app.tsx`, `src/i18n/*.json` consent keys, `supabase/**`, `scripts/generate-event-allowlist.mjs`). Touch only what you own. If `pnpm verify` fails only in files you do not own, wait 60 s, rerun once, then report naming them.
- Specs are in `/Users/long18/Desktop/Projects/Port` (read-only). Re-implement them clean and structured: one public thing per file, files under 200 lines, no hardcoded user-facing text, `src/engine/core/**` imports nothing outside core. Match the prototype's numbers exactly (timings, sizes, breakpoints).

## Bead

`long18_github_io-u6b.21` — Docs drift: status lines and Known gaps that understate or overstate v4

## Goal

Docs only, no code. For each claim below, confirm it against the code with a grep before editing; fix only what is wrong.

1. `docs/README.md`: the opening line says engine and features are not built; the status table lists HUD tone flip, camera rig and plain mode as missing. `.hud[data-tone='light']` is in `src/styles/tokens.css`, `src/engine/camera/apply-camera.ts` exists, `src/plain/**` exists. Make the opening line and every status row true today.
2. `docs/features/stages/README.md` Known gaps: says the prototype's custom materials are not rebuilt (`knit-material.ts`, `hand-curl-rig.ts`, `knight-mixer.ts`, `pane-glass-shaders.ts` exist) and names the deleted `placeholder-lights.ts`.
3. `docs/features/hud/README.md`: says there is no keys line or gate idle tip (`keys-key.ts`, `hud-gate-tip.tsx`, `gate-tip-policy.ts` exist).
4. `docs/features/i18n/README.md`: says the HUD does not call `t()` (it does, about 30 calls in `src/hud`).
5. Do not touch camera or rendering docs (another worker).

Rules: documents name files and exported names, never line numbers; Status line values follow the existing docs. `node scripts/check-docs.mjs` passes. No `pnpm verify` needed (docs only).

## Owns

`docs/README.md`, `docs/features/stages/README.md`, `docs/features/hud/README.md`, `docs/features/i18n/README.md`.

## Report path

`/private/tmp/claude-502/-Users-long18--claude-spares-spare-qpSfHG/788f6e35-9727-4ddd-9ca8-bb0340fe7109/scratchpad/long18_github_io-u6b.21.txt` — only there, not under docs/.

## Known gaps

- None recorded yet.
