# Worker brief — long18_github_io-kab.22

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
- Other workers run at the same time (audio: `src/engine/audio/**`; asset loading: `src/engine/assets/**`, `src/engine/stages/stage-context.ts`, `src/engine/render/**`). Touch only what you own. If `pnpm verify` fails only in files you do not own, wait 60 s, rerun once, then report naming them.
- Run `pnpm verify` with a watchdog: `perl -e 'alarm 600; exec @ARGV' pnpm verify`. Lint fails on any warning.
- Specs are in `/Users/long18/Desktop/Projects/Port` (read-only). This repo re-implements them clean and structured: one public thing per file, files under 200 lines, no hardcoded user-facing text, `src/engine/core/**` imports nothing outside core.
- Icons: reuse the app's existing icon (`public/favicon.ico`) if one is ever needed; never draw new ones.
- Package approved by the owner (D25): `simple-icons` (latest stable, pinned exact). Import icons by name only, never the whole set; check the built bundle does not grow by the full icon set (state the size delta in NOTES).

## Bead

`long18_github_io-kab.22` — Skill icons on Stack coins

## Goal

Spec: `/Users/long18/Desktop/Projects/Port/docs/decisions.md` W41, `/Users/long18/Desktop/Projects/Port/docs/features/stages/03-stack.md` (coins and chips). Skills carry an icon field? Check `src/content/schema/skill.ts`: if a skill has an icon slug use it; else map by skill name in `src/engine/stages/stack/skill-icons.ts` (one table: skill name → simple-icons export); else up to three letters.
1. `src/engine/stages/stack/skill-icons.ts`: lookup returning `{ kind: 'icon', path, hex }` or `{ kind: 'letters', text }`.
2. Coin faces: draw the icon path (SVG path from simple-icons) or the letters onto a small `CanvasTexture` per coin in `build` (allocated once, tracked for disposal), ink on paper; colour from the palette, not the brand hex (D27).
3. Tests for the lookup (known skill → icon, unknown → letters ≤ 3) and that every coin gets a texture that is disposed on release.

## Tests

As above; `pnpm verify` passes.

## Owns

`package.json`, `pnpm-lock.yaml`, `src/engine/stages/stack/**`, `tests/engine/stages/stack/**`.

## Report path

`/private/tmp/claude-502/-Users-long18-Desktop-Projects-long18-github-io/467ff289-5818-487b-8e06-b68f2fbffe61/scratchpad/long18_github_io-kab.22.txt` — only there, not under docs/.

## Known gaps

- None recorded yet.
