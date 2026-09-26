# Worker brief — long18_github_io-ahu.3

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
- Other workers run at the same time (asset loading: `src/engine/assets/**`, `src/engine/stages/stage-context.ts`, `src/engine/render/**`; stack icons: `src/engine/stages/stack/**`, `package.json`). Touch only what you own. If `pnpm verify` fails only in files you do not own, wait 60 s, rerun once, then report naming them.
- Run `pnpm verify` with a watchdog: `perl -e 'alarm 600; exec @ARGV' pnpm verify`. Lint fails on any warning.
- Specs are in `/Users/long18/Desktop/Projects/Port` (read-only). This repo re-implements them clean and structured: one public thing per file, files under 200 lines, no hardcoded user-facing text, `src/engine/core/**` imports nothing outside core.
- Icons: reuse the app's existing icon (`public/favicon.ico`) if one is ever needed; never draw new ones.
- No new packages, no audio files. Use what is built: `src/engine/audio/audio-graph.ts`, `audio-unlock.ts`, `sound-preference.ts`, `visibility-audio.ts`, `voices/**` (read their exports first).
- The audio director reads the engine snapshot (read-only) and plays; it never changes engine state. The HUD sound button already sends `setSound` and the snapshot has `soundOn`.

## Bead

`long18_github_io-ahu.3` — Audio director: beds per stage and one-shots from the snapshot

## Goal

Spec: `/Users/long18/Desktop/Projects/Port/docs/features/audio/README.md` §1 (beds remembered while locked/muted; one-shots before unlock dropped), §3 (event map), §4 (muffle while the Explore card or contact dialog is open), §6 (effect fired from the frame that shows it).
1. `src/engine/audio/stage-beds.ts` (pure): stage id → bed set and levels (gate → `gate`; player → `s1`; shipped, stack → `s23`; timeline → `s45`; explore → `s45` at 0.6 + `s5`), hold crossfade rule (only where the mood changes: gate→player, stack→timeline).
2. `src/engine/audio/audio-events.ts` (pure): diff two snapshots → events: `stageEntered(id, first)`, `holdStart(p)`, `holdCancel`, `holdComplete`, `shatterBreak`, `tunnelStart`, `coin` (Stack chip beat starts — derive from stack copy refs and beat windows if available, else skip and say so).
3. `src/engine/audio/audio-director.ts`: `createAudioDirector({ graph, createVoices })` → `{ frame(snapshot, dt), setMuffle(open), dispose() }`; beds fade out 1.5 s / in 2 s; first-entry `tick`; hold sweep from progress; glass / tunnel one-shots; respects `soundOn` (mute via graph) and the stored preference (`sound-preference.ts`) — the HUD toggle should update the preference.
4. `src/app.tsx`: create graph + unlock on the canvas/window, visibility handling, director `frame` from the existing frame loop step; dispose on unmount. Keep `src/app.tsx` ≤ 200 lines (helpers in `src/engine/audio/attach-audio.ts`).
5. Explore card and contact dialog: `src/panels/explore/explore-card.tsx` may dispatch a `CustomEvent('portfolio:muffle', { detail: open })` on window; listen in `attach-audio.ts` and play `whoosh` + muffle; Explore controls fire `click` via `CustomEvent('portfolio:ui-click')`.
6. Update `docs/features/audio/README.md`.

## Tests

Pure tests for bed sets, hold crossfade, event diffing (each event once); director tests with fake voices: beds switch on stage change with the fade times, tick only first time, nothing before unlock, mute respected; attach-audio detaches all listeners. `pnpm verify` passes; `perl -e 'alarm 360; exec @ARGV' pnpm test:a11y` passes.

## Owns

`src/engine/audio/stage-beds.ts`, `audio-events.ts`, `audio-director.ts`, `attach-audio.ts`, `src/app.tsx`, `src/panels/explore/explore-card.tsx` and explore controls (event dispatch only), `tests/engine/audio/director/**`, `docs/features/audio/README.md`.

## Report path

`/private/tmp/claude-502/-Users-long18-Desktop-Projects-long18-github-io/467ff289-5818-487b-8e06-b68f2fbffe61/scratchpad/long18_github_io-ahu.3.txt` — only there, not under docs/.

## Known gaps

- None recorded yet.
