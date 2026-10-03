# Worker brief — long18_github_io-u6b.10.1

Status: Draft

## Worker contract

- Do only the bead task named. Do not expand scope.
- Do not rethink architecture; follow `docs/foundation/architecture.md` and `CLAUDE.md`.
- Do not use thinking/reasoning mode. Execute → test → report.
- Report in exact STATUS/METRICS shape from `docs/orchestration/orchestrator-brief.md`.
- If blocked, stop and return ASK. Do not invent policy.
- Time limits: no single command runs longer than 10 minutes, and a whole task longer than 30 minutes. Do not download browsers, SDKs or other large binaries; use what is installed. If a command hits its limit, kill it, report `STATUS: fail` with the command and its last output, and ASK.
- Do not commit or push. Do not add packages.
- Claim with `bd update <id> --claim`; close with `bd close <id>` only when acceptance passes.
- Other workers run in parallel on `src/engine/assets/**`, `src/engine/stages/press-start/**`, `src/hud/**`, `src/admin/**`, `scripts/check-i18n*`, `package.json`. Touch ONLY the files listed under "Owns". If `pnpm verify` fails only in files you do not own, wait 60 s, rerun once, then report naming them and judge your slice by `pnpm exec vitest run <your tests>`, `pnpm exec eslint <your files> --max-warnings 0` and `node scripts/check-file-length.mjs`.
- Run `pnpm verify` with a watchdog: `perl -e 'alarm 600; exec @ARGV' pnpm verify`. Lint fails on any warning.
- `src/engine/core/**` imports nothing outside core and never touches `sessionStorage`; storage lives in a small adapter outside core that feeds intents in.

## Bead

`long18_github_io-u6b.10.1` — Returning visitor: keep last stage and sound for the session, skip the gate on reload

## Goal

Spec: `/Users/long18/Desktop/Projects/Port/docs/features/loader/README.md` §7: "The last reached stage and the sound setting are kept for the session. On reload the gate is skipped and the timeline jumps to that stage." Prototype behaviour in `/Users/long18/Desktop/Projects/Port/prototypes/shared/` (grep `sessionStorage`).

1. Tests first: a pure `src/session/visit-memory.ts` (read/write `{ lastStage, muted }` with a storage passed in; bad or missing JSON → nothing remembered).
2. On boot (the file that creates the engine and store, e.g. `src/main.tsx` or its boot module): if a last stage is remembered, skip the gate and send the existing jump intent to that stage; apply the remembered mute through the existing audio/mute intent. Save when the reached stage or mute changes.
3. Plain mode and `?experience` deep links keep working; a first visit is unchanged. Reduced motion: the jump does not animate if the jump already respects it.
4. Update `tests/e2e/experience-smoke.spec.ts` only if it now needs a fresh context; never weaken its assertions.

## Acceptance

Unit tests for the memory and the boot decision; `pnpm verify` passes; `docs/features/loader/README.md` (v4) states it and drops it from Known gaps.

## Owns

`src/session/**`, the boot file(s) you change (name them), `tests/session/**`, `docs/features/loader/README.md`.

## Report path

`/private/tmp/cursor-orch/long18_github_io-u6b.10.1.txt` — only there, not under docs/.

## Known gaps

- None recorded yet.
