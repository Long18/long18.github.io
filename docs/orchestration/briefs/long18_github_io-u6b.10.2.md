# Worker brief — long18_github_io-u6b.10.2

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
- Other workers run in parallel on `src/engine/**`, `src/session/**`, `src/main.tsx`, `src/admin/**`, `scripts/check-i18n*`, `package.json`. Touch ONLY the files listed under "Owns". If `pnpm verify` fails only in files you do not own, wait 60 s, rerun once, then report naming them and judge your slice by `pnpm exec vitest run <your tests>`, `pnpm exec eslint <your files> --max-warnings 0` and `node scripts/check-file-length.mjs`.
- Run `pnpm verify` with a watchdog: `perl -e 'alarm 600; exec @ARGV' pnpm verify`. Lint fails on any warning.
- HUD reads the store snapshot and sends intents; it never imports `three`. i18n: add only `tips.*` keys, en and vi; never reorder other keys.

## Bead

`long18_github_io-u6b.10.2` — Ruler and language tips beside their controls, at most three per visit

## Goal

Spec: `/Users/long18/Desktop/Projects/Port/docs/features/hud/README.md` §6 (first bullet) and prototype `/Users/long18/Desktop/Projects/Port/prototypes/shared/hud-demo.js`, layer `prototypes/layers/20-hud/`. The gate tip already exists: copy its pattern (`src/hud/gate/gate-tip-policy.ts`, `src/hud/gate/hud-gate-tip.tsx`) instead of inventing a second style.

1. Ruler tip: the first time a stage can be jumped, a short tip appears next to the ruler (`src/hud/ruler/**`), announced by a polite status region, gone when the ruler is used, shown at most three times per visit.
2. Language tip: on a browser whose language is Vietnamese while the page is English (or the reverse), a tip next to the language switch; same rules.
3. Tips never cover a control and keep 44 px targets; reduced motion = no slide.
4. Tests first for the two policies (when shown, when hidden, the per-visit cap) with fake timers.

## Acceptance

Unit tests pass; `pnpm verify` passes; `perl -e 'alarm 420; exec @ARGV' pnpm test:a11y` passes; v4 `docs/features/hud/README.md` updated.

## Owns

`src/hud/ruler/**`, `src/hud/tips/**` (new, if shared), `src/hud/hud-root.tsx` (mount only), `src/i18n/*.json` (`tips.*` only), `tests/hud/**`, `docs/features/hud/README.md`.

## Report path

`/private/tmp/cursor-orch/long18_github_io-u6b.10.2.txt` — only there, not under docs/.

## Known gaps

- None recorded yet.
