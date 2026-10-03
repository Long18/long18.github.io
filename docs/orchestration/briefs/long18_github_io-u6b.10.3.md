# Worker brief — long18_github_io-u6b.10.3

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
- Other workers run in parallel on `src/**` and may add `tips.*` keys to `src/i18n/*.json`. Touch ONLY the files listed under "Owns". Never edit the i18n JSON files yourself: if the check finds gaps, list them in NOTES and ASK.
- Run `pnpm verify` with a watchdog: `perl -e 'alarm 600; exec @ARGV' pnpm verify`. Lint fails on any warning.

## Bead

`long18_github_io-u6b.10.3` — i18n parity check over en/vi interface files and the content snapshot, in verify

## Goal

Spec: `/Users/long18/Desktop/Projects/Port/docs/features/i18n/README.md` §2: English is the fallback for a missing Vietnamese string; a missing English string fails; a parity script compares the two interface files and the content snapshot and is part of `pnpm verify`.

1. `scripts/check-i18n.mjs` (plain Node, no new packages): compare key sets of `src/i18n/en.json` and `src/i18n/vi.json`. A key in vi but not en → fail. A key in en but not vi → warning line (falls back), not a fail. Empty English strings → fail.
2. Content snapshot: read the generated snapshot the build uses (find where `pnpm content:snapshot` writes; if it is absent in a clean checkout, read the committed fallback the build uses and say which). Every i18n field object `{ en, vi }` must have a non-empty `en`; count missing `vi` as warnings. Print one summary line like the other `check-*` scripts.
3. Tests first in `tests/scripts/check-i18n.test.ts` with small fixtures (export the compare functions from a module the script imports, e.g. `scripts/lib/i18n-parity.mjs`).
4. Append `node scripts/check-i18n.mjs` to the `verify` script in `package.json` after `check-docs`.

## Acceptance

Tests pass; `pnpm verify` passes with the new step on the current tree (if it fails on real gaps, report the list and ASK instead of editing JSON); `docs/features/i18n/README.md` (v4) and `docs/operations/README.md` (if it lists checks) mention it.

## Owns

`scripts/check-i18n.mjs`, `scripts/lib/i18n-parity.mjs`, `tests/scripts/check-i18n.test.ts`, `package.json` (`verify` line only), `docs/features/i18n/README.md`, `docs/operations/README.md`.

## Report path

`/private/tmp/cursor-orch/long18_github_io-u6b.10.3.txt` — only there, not under docs/.

## Known gaps

- None recorded yet.
