# Worker brief — long18_github_io-kab.9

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
- Other workers run at the same time (kab.4: `supabase/seed.sql`, `src/content/snapshot/fixture.ts`, `src/content/stage-copy.ts`; kab.5: `src/engine/render/scene-director*.ts`, `src/engine/stages/stage-registry.ts`, `src/app.tsx`, core timeline/segment update speed; kab.6: `src/engine/camera/**`; kab.7: `src/engine/stages/press-start/**`; kab.8: `src/engine/stages/player/**`). Touch only what you own. If `pnpm verify` fails only in files you do not own, wait 60 s, rerun once, then report naming them.
- Run `pnpm verify` with a watchdog: `perl -e 'alarm 600; exec @ARGV' pnpm verify`. Lint fails on any warning.
- Specs are in `/Users/long18/Desktop/Projects/Port` (read-only). This repo re-implements them clean and structured: one public thing per file, files under 200 lines, no hardcoded user-facing text, `src/engine/core/**` imports nothing outside core.
- Icons: reuse the app's existing icon (`public/favicon.ico`) if one is ever needed; never draw new ones.
- No new packages.

## Bead

`long18_github_io-kab.9` — Check the 200-line file rule in verify

## Goal

CLAUDE.md: "One public class or component per file. Split files over 200 lines." Nothing checks it, and a worker shipped a 202-line file.
1. `scripts/check-file-length.mjs`: walk `src/` and `scripts/` (`.ts`, `.tsx`, `.mjs`), fail listing every file over 200 lines; skip generated JSON. Print `check-file-length: ok (N files)` on success.
2. `package.json` `verify`: run it right after lint. Only the verify script line changes.
3. If any file is over 200 lines today (outside files other workers own), split it without behaviour change; if one is owned by another worker, report it in NOTES instead of editing.
4. One line in `docs/foundation/toolchain.md`.

## Tests

Run the script; `pnpm verify` passes. A tiny self-check: the script exits non-zero on a temp fixture file over 200 lines (test under `tests/scripts/` or an assert in the script run by vitest).

## Owns

`scripts/check-file-length.mjs`, `package.json` (verify script line only), `tests/scripts/**`, `docs/foundation/toolchain.md`.

## Report path

`/private/tmp/claude-502/-Users-long18-Desktop-Projects-long18-github-io/467ff289-5818-487b-8e06-b68f2fbffe61/scratchpad/long18_github_io-kab.9.txt` — only there, not under docs/.

## Known gaps

- None recorded yet.
