# Worker brief — long18_github_io-2dr

Status: Draft

## Worker contract

- Do only the bead task named. Do not expand scope.
- Do not rethink architecture; follow `docs/foundation/architecture.md` and `CLAUDE.md`.
- Do not use thinking/reasoning mode. Execute → test → report.
- Report in exact STATUS/METRICS shape from `docs/orchestration/orchestrator-brief.md`.
- If blocked, stop and return ASK. Do not invent policy.
- Do not commit or push. Do not add packages unless the brief says so.
- Claim with `bd update <id> --claim`; close with `bd close <id>` only when acceptance passes.
- Other workers run in parallel: touch ONLY the files listed under "Owns".
- Two other workers run at the same time (fonts in `public/fonts` + `src/styles/base.css`; HUD tone in `src/styles/tokens.css`). Touch only what you own. If `pnpm verify` fails only in files you do not own, wait 60 s, rerun once, then report naming them.
- No packages. Spec (read-only): `/Users/long18/Desktop/Projects/Port/docs/features/hud/README.md` §3 (tone and 0.6 s transition), `/Users/long18/Desktop/Projects/Port/prototypes/layers/20-hud/hud.css` (light values), `/Users/long18/Desktop/Projects/Port/docs/design/design-system/tokens.md` if present.

## Bead

`long18_github_io-2dr` — HUD colours follow sceneTone

## Goal

`HudRoot` already sets `data-tone="dark|light"` from the snapshot. In `src/styles/tokens.css`, give every `--hud-*` colour token a light-scene value under `.hud[data-tone='light']` (values from the prototype), and a 0.6 s colour transition on the HUD (instant under `prefers-reduced-motion`). No component changes unless a component hardcodes a colour instead of a `--hud-*` token — then switch it to the token (list in NOTES).

## Tests

`tests/styles/hud-tone.test.ts`: read `tokens.css` and assert every `--hud-*` colour declared for dark has a light override.

## Owns

`src/styles/tokens.css`, `src/hud/**` (colour tokens only), `tests/styles/**`, `docs/features/hud/README.md` (remove the tone gap).

## Report path

`/private/tmp/claude-502/-Users-long18-Desktop-Projects-long18-github-io/467ff289-5818-487b-8e06-b68f2fbffe61/scratchpad/long18_github_io-2dr.txt` — only there, not under docs/.

## Known gaps

- None recorded yet.
