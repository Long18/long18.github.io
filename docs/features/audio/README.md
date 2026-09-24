# Audio

Status: In progress

Web Audio graph, gesture unlock, mute, muffle bus, synthesis voices, and a snapshot-driven audio director.

## 1. Built in this slice

| Module | Role |
|---|---|
| `src/engine/audio/audio-config.ts` | Muffle and mute timing constants; geometric muffle cutoff for amounts 0 / 0.5 / 1 |
| `src/engine/audio/audio-graph.ts` | `createAudioGraph({ createContext })` — lazy unlock; muffle bus (gain → low-pass Q 0.7) and clean bus → master → compressor → destination; `setMuted`, `setMuffle`, `suspend` / `resume`, `dispose` |
| `src/engine/audio/audio-unlock.ts` | One-time `pointerdown` / `keydown` / `touchstart` on a target → `graph.unlock()` |
| `src/engine/audio/sound-preference.ts` | `localStorage` key `portfolio.sound` (`on` / `off`); default is play after unlock unless stored `off` |
| `src/engine/audio/visibility-audio.ts` | Suspend when `document.hidden`, resume when visible |
| `src/engine/audio/voices/**` | Web Audio beds and one-shots (synth, no files) |
| `src/engine/audio/stage-beds.ts` | Pure stage id → bed mix; hold crossfade only gate→player and stack→timeline |
| `src/engine/audio/audio-events.ts` | Diff consecutive snapshots → stage, hold, cover, and stack coin events |
| `src/engine/audio/audio-director.ts` | `createAudioDirector` — beds (1.5 s out / 2 s in), hold sweep, shatter/tunnel/coin/tick; respects unlock and `soundOn` |
| `src/engine/audio/attach-audio.ts` | Wire graph, unlock, visibility, director, muffle/`click` window events, preference sync; used from `src/app.tsx` |
| `src/panels/explore/explore-card.tsx` | `portfolio:muffle` while the card is open; close triggers `portfolio:ui-click` |

`attach-audio` calls `director.frame(snapshot, dt)` from the main frame loop. The director reads the snapshot only; it never dispatches engine intents except via `attach-audio` preference bootstrap.

Explore chip controls dispatch `portfolio:ui-click` on change. Coin one-shots use `DEFAULT_STACK_CHIP_TOTAL` (8) and the same progress windows as the stack stage card until stage copy is wired into the audio layer.

## 2. Not built yet

- Gate drawing loop tied to pointer speed on the canvas gate
- `loader` on circle accept
- Contact dialog muffle (no contact dialog in panels yet)
- Ducking foreground cues

## Known gaps

- Loudness and taste are untuned; tests assert event wiring, bed targets, and graph ramps, not what you hear.
- Stack `coin` events use a fixed chip total, not live content chip count.
- Reduced motion keeps sound on (W42); no separate audio-off path for reduced motion.