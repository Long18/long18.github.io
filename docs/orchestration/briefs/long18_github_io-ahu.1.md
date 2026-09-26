# Worker brief — long18_github_io-ahu.1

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
- Other workers run at the same time (synth voices: `src/engine/audio/voices/**`). Touch only what you own. If `pnpm verify` fails only in files you do not own, wait 60 s, rerun once, then report naming them.
- Run `pnpm verify` with a watchdog: `perl -e 'alarm 600; exec @ARGV' pnpm verify`. Lint fails on any warning.
- Specs are in `/Users/long18/Desktop/Projects/Port` (read-only). This repo re-implements them clean and structured: one public thing per file, files under 200 lines, no hardcoded user-facing text, `src/engine/core/**` imports nothing outside core.
- Icons: reuse the app's existing icon (`public/favicon.ico`) if one is ever needed; never draw new ones.
- No new packages and no audio files: Web Audio only (W42). Howler is not used. Nothing under `src/engine/audio/**` imports React, `three` or core internals beyond types.
- Inject `AudioContext` (a factory) so tests run in Node with a small fake; never touch `window.AudioContext` at import time.

## Bead

`long18_github_io-ahu.1` — Audio graph: unlock on gesture, buses, mute, hidden tab

## Goal

Spec: `/Users/long18/Desktop/Projects/Port/docs/features/audio/README.md` §1 (unlock, graph, hidden tab, mute, reduced motion keeps sound), §4 (muffle), §6 (one master gain; a "sound off" choice survives to the next visit).
1. `src/engine/audio/audio-graph.ts`: `createAudioGraph({ createContext })` → `{ unlock(), context, muffleBus, cleanBus, setMuted(on), setMuffle(amount), suspend(), resume(), dispose() }`. Nothing is created before `unlock()`. Graph: muffle bus (gain → low-pass Q 0.7) and clean bus → master gain → compressor → destination. Mute ramps master to 0 in 0.05 s, back to 1 in 0.4 s. Muffle amount 0/0.5/1 → 22050/750/350 Hz (geometric between), in 0.25 s / out 0.35 s. Numbers in `audio-config.ts`.
2. `src/engine/audio/audio-unlock.ts`: attaches one-time pointerdown/keydown/touchstart listeners to a target, calls `graph.unlock()` once, detaches.
3. `src/engine/audio/sound-preference.ts`: read/write `localStorage` key `portfolio.sound` (`on`/`off`), try/catch; default: sound plays after the first gesture unless the stored choice is `off`.
4. `src/engine/audio/visibility-audio.ts`: suspend on hidden, resume on visible; returns detach.
5. `docs/features/audio/README.md` (this repo): what is built.

## Tests

Tests with a fake AudioContext (records nodes, connections and ramps): nothing before unlock; unlock once; mute ramps; muffle cutoffs at 0/0.5/1 and a midpoint; preference read/write with throwing storage; visibility suspend/resume; dispose disconnects. `pnpm verify` passes.

## Owns

`src/engine/audio/audio-graph.ts`, `audio-config.ts`, `audio-unlock.ts`, `sound-preference.ts`, `visibility-audio.ts`, `tests/engine/audio/graph/**`, `docs/features/audio/README.md`.

## Report path

`/private/tmp/claude-502/-Users-long18-Desktop-Projects-long18-github-io/467ff289-5818-487b-8e06-b68f2fbffe61/scratchpad/long18_github_io-ahu.1.txt` — only there, not under docs/.

## Known gaps

- None recorded yet.
