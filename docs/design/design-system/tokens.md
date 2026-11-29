# Tokens

Status: Built

Token values live in `src/styles/tokens.css` as a Tailwind 4 `@theme` block (names match Port `prototypes/shared/tokens.css`). Colours are OKLCH. Nothing imports that file until fpw.3 wires the Vite entry.

## 1. Colour

| Token | Role |
|---|---|
| `--color-ink` | Near-black ink |
| `--color-ink-raised` | Raised ink surface |
| `--color-paper` | Warm paper |
| `--color-paper-sunk` | Recessed paper |
| `--color-accent-soft` | Yellow step 1 |
| `--color-accent` | Yellow step 2 (the one accent) |
| `--color-accent-strong` | Yellow step 3, darkened for 3:1 borders on paper |
| `--color-on-accent` | Text on accent |
| `--color-signal` | Red for errors, limits, live |
| `--color-focus` | Focus ring |
| `--border-ink`, `--shadow-hard`, `--shadow-hard-pressed`, `--radius-card`, `--radius-pill` | Ink surfaces: 2px border, 4px hard shadow (1px pressed with a 3px translate), 16px cards, pill controls |
| `--ui-*`, `--edge-x`, `--edge-y`, `--control-size` | `--ui-*` are the ink-on-paper surface roles for plain and admin pages (fg, fg-muted, surface, surface-hover, border, line, shadow); `--edge-*` and `--control-size` set HUD and control spacing |

## 2. Type

| Token | Face |
|---|---|
| `--font-display` | Fraunces (stand-in for Hobeaux until a full licence exists) |
| `--font-ui` | Nunito |
| `--font-label` | Nunito 800, uppercase, tracked |

## 3. Motion and space

Durations: 150, 200, 300, 600 ms (0 under reduced motion); page change `--duration-page-out`/`-in`/`-fly`, beat `--duration-beat-in`; curves `--ease-out`, `--ease-in-out`, `--ease-expo`. Rule, enforced by `tests/styles/style-literals.test.ts`: a hex or rgb colour, a `cubic-bezier` or a font family appears only in `tokens.css` (and `fonts.css` for `@font-face`); every other stylesheet reads a token. Code follows the same rule (D48): a colour for `three` or a canvas is a `--scene-*` token mirrored in `SCENE_COLOURS` (`src/styles/scene-palette.ts`), and a timer's duration is a `--duration-*` token mirrored in `DURATIONS` (`src/motion/durations.ts`); `tests/styles/ts-colour-literals.test.ts` enforces the colours. Spacing on a 4 px scale. One breakpoint at 768 px. Stacking via `--z-*` only.

## Known gaps

- `--ui-*`, `--edge-*` and `--control-size` stay as a role layer for the plain pages and admin; they resolve to the ink and paper values above (`--ui-fg` is `--color-ink`, `--ui-surface` is `--color-paper`, `--ui-shadow` is `--shadow-hard`). The owner ruled they are kept, not folded into the base tokens, because plain and admin styles read roles, not colours. A new plain or admin style uses a `--ui-*` role; a new experience style uses the base token. Folding them later is a rename across `plain*.css`, `works*.css`, `project-page*.css` and `admin-shadcn.css`.
- Font `@font-face` rules and self-hosted files are not in `tokens.css`; they land with the asset pipeline.
- `base.css` and stylesheet entry wiring are fpw.3 / later tasks.
