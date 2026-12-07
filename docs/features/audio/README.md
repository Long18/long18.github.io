# Audio

Status: Draft (one sine bed per stage, unlocked on the first pointer, silent while sound is off)

Web Audio graph, gesture unlock, mute, muffle bus, synthesis voices, and a snapshot-driven audio director.

## 1. Built in this slice

| Module | Role |
|---|---|
| `src/engine/audio/stage-bed.ts` | One sine note per stage. Starts on the first pointer. Silent when sound is off or the phase is not running |
| `src/engine/audio/one-shots.ts` | Pooled UI one-shots (gate chime, hold complete, button click, stage transition). Pre-decoded buffers, intent-triggered, zero allocation per frame. Routes through AudioGraph direct/muffle bus. |
| `src/engine/audio/sounds/index.ts` | UI sound definitions and volume/rate presets. |
| `src/engine/audio/beds/index.ts` | Layered bed definitions per stage (`getStageBed`, `BED_STAGE_IDS`), read by `stage-bed.ts` |

## 2. Not built yet

- Gate drawing loop tied to pointer speed on the canvas gate
- `loader` on circle accept
- Contact dialog muffle (no contact dialog in panels yet)
- Ducking foreground cues

## Known gaps

- Loudness and taste are untuned; tests assert event wiring, bed targets, and graph ramps, not what you hear.
- Stack `coin` events use a fixed chip total, not live content chip count.
- Reduced motion keeps sound on (W42); no separate audio-off path for reduced motion.