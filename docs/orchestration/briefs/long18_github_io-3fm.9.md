# Worker brief — long18_github_io-3fm.9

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
- One other worker edits `package.json` and `src/store/` at the same time; ignore them. No new packages.
- Spec (read-only): `/Users/long18/Desktop/Projects/Port/docs/features/engine/README.md` §4 (keyboard first-class) and `/Users/long18/Desktop/Projects/Port/prototypes/shared/stage-scroll.js` (wheel clamp 500 per event, Space rules).

## Bead

`long18_github_io-3fm.9` — Input: wheel, touch and keyboard to intents

## Goal

`src/engine/input/attach-input.ts`: `attachInput(target: HTMLElement | Window, send: (intent: EngineIntent) => void, opts: { viewportHeight: () => number, gateShown: () => boolean })` → `detach()`.

- Wheel: `scrollBy` with deltaY clamped to ±500 per event and converted to viewport heights; `passive: false`, preventDefault.
- Touch: vertical drag → `scrollBy` (finger up scrolls forward).
- Keys: ArrowDown/PageDown/Space → forward, ArrowUp/PageUp/Shift+Space → back (Page = 1 viewport, arrows = 0.1); when `gateShown()`, Space and Enter keydown → `holdStart`, keyup → `holdEnd` (ignore key repeat). Ignore events from inputs, textareas, selects and contenteditable.
- `detach()` removes every listener.
- Use whatever `EngineIntent` shape `src/engine/core/engine/engine-intents.ts` exports; read it first.
- `tests/engine/input/attach-input.test.ts` in jsdom (`// @vitest-environment jsdom`; if jsdom is not installed, build a minimal EventTarget stub instead — do not add packages): wheel clamp, key mapping, hold start/end only when gate shown, typing in an input ignored, detach removes listeners.

## Owns

`src/engine/input/**`, `tests/engine/input/**`.

## Report path

`/private/tmp/claude-502/-Users-long18-Desktop-Projects-long18-github-io/467ff289-5818-487b-8e06-b68f2fbffe61/scratchpad/long18_github_io-3fm.9.txt` — only there, not under docs/.

## Known gaps

- None recorded yet.
