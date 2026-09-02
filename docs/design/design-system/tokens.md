# Tokens

Status: Planned

Names that will live in `src/styles/tokens.css` as a Tailwind `@theme` block. Colours are OKLCH.

## 1. Colour

| Token | Role |
|---|---|
| `--color-ink` | Near-black ink |
| `--color-ink-raised` | Raised ink surface |
| `--color-paper` | Warm paper |
| `--color-paper-sunk` | Recessed paper |
| `--color-accent-soft` | Yellow step 1 |
| `--color-accent` | Yellow step 2 (the one accent) |
| `--color-accent-strong` | Yellow step 3 (borders on dark) |
| `--color-on-accent` | Text on accent |
| `--color-signal` | Red for errors, limits, live |
| `--color-focus` | Focus ring |
| `--hud-fg`, `--hud-fg-muted`, `--hud-surface`, `--hud-border` | HUD on the active scene tone |

## 2. Type

| Token | Face |
|---|---|
| `--font-display` | Baloo 2 |
| `--font-ui` | Nunito |
| `--font-label` | Nunito 800, uppercase, tracked |

## 3. Motion and space

Durations: 150, 200, 300, 600 ms (0 under reduced motion). Spacing on a 4 px scale. One breakpoint at 768 px. Stacking via `--z-*` only.

## Known gaps

- Exact OKLCH values land with `tokens.css` in M1.
- Font files and their licence records land with the asset pipeline.
