# Worker brief — long18_github_io-3fm.12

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
- Three other workers build HUD controls under `src/hud/` at the same time; one fixes the engine. Touch only what you own. If `pnpm verify` fails only in files you do not own, wait 60 s and rerun once, then report naming those files.
- No new packages. Styling: Tailwind utility classes using the tokens in `src/styles/tokens.css` (no new CSS files). Every control ≥ 44 px, keyboard reachable, labelled. All text through `t(locale, key)` from `src/i18n`; add no keys outside `hud.gate.*` (add to both en.json and vi.json if needed; list new VI strings in NOTES).
- Read first: `src/hud/hud-root.tsx`, `src/store/use-snapshot.ts`, `src/store/engine-store.ts`, `EngineSnapshot` in `src/engine/core/engine/snapshot.ts`.
- Visual reference (read-only, do not copy files): `/Users/long18/Desktop/Projects/Port/prototypes/layers/20-hud/demo.html`, `hud.css`, `/Users/long18/Desktop/Projects/Port/prototypes/shared/hud-demo.js`, spec `/Users/long18/Desktop/Projects/Port/docs/features/hud/README.md`.
- Components take `{ store: EngineStore; locale: Locale }` props, read the snapshot with `useSnapshot`, send intents with `store.dispatch`. They never import three or the renderer. Do NOT edit `hud-root.tsx`; the orchestrator mounts your component.

## Bead

`long18_github_io-3fm.12` — HUD gate, hint and loader in React

## Goal

`src/hud/gate/`: `HudGate` (88 px button, ring fills from `snapshot.gate.holdProgress`, pointer down/up and Space/Enter keydown/keyup → `holdStart`/`holdEnd`, ignores key repeat, visible only when `gate.shown`), `HudHint` (one line from `snapshot.hint`: scroll/hold/loading; hidden while the gate shows), `HudLoader` (counter from `loadProgress` while phase is loading). Keys for these may already exist under `hud.gate`, `hud.hint`, `hud.loader`: reuse them; you may own those three groups.

## Tests

`tests/hud/gate/*.test.tsx` with `react-dom/server` `renderToString` for markup/labels per snapshot state, plus pure helpers tested directly.

## Owns

`src/hud/gate/**`, `tests/hud/gate/**`, `hud.gate.*` keys in `src/i18n/en.json` and `vi.json`, `hud.hint.*`, `hud.loader.*`, `docs/features/hud/README.md` (status + Known gaps).

## Report path

`/private/tmp/claude-502/-Users-long18-Desktop-Projects-long18-github-io/467ff289-5818-487b-8e06-b68f2fbffe61/scratchpad/long18_github_io-3fm.12.txt` — only there, not under docs/.

## Known gaps

- None recorded yet.
