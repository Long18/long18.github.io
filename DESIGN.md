# Design contract

Agents read this before touching the interface. When it disagrees with `src/styles/tokens.css`, the tokens win and this file is corrected.

## Product

- **What:** the portfolio of a game developer, as a short interactive experience plus a plain version.
- **For:** recruiters and engineering leads (two minutes, often on a phone); fellow developers (longer, desktop).
- **Jobs:** learn who he is, see what he shipped, see his stack, contact him.
- **Copy:** English and Vietnamese. No hardcoded user-facing strings.
- **Display name:** William. **Full name:** Lê Nguyễn Thành Long. **Role:** Game Engineer.

## Visual system

- **Mood:** paper and ink, with rounded, friendly type; one yellow for highlights.
- **Tokens:** `src/styles/tokens.css` (`@theme`). Colours in OKLCH. Until that file exists, the names below are the contract.
- **Base:** `--color-ink` (near-black ink), `--color-paper` (warm paper).
- **Accent:** `--color-accent` (yellow, with `-soft` and `-strong` steps), used sparingly. `--color-signal` (red) marks small signals only: an error, a limit, a live state.
- **HUD:** sits on paper; `--hud-*` survive only as aliases in `src/styles/ink.css` until the HUD rewrite.
- **Type:** display Baloo 2 (`--font-display`); interface Nunito (`--font-ui`); labels and counters Nunito at 800 (`--font-label`), uppercase and tracked.
- **Surfaces:** paper pills and cards with `--border-ink` and `--shadow-hard` (`.ink-card`, `.ink-pill`).
- **Shape:** round controls; 16–24 px radius on panels.
- **Motion:** 150, 200, 300 ms in the interface; 600 ms for HUD recolour. Durations become 0 under reduced motion.
- **Scene:** soft, rounded subjects; scene tones flip between ink and paper stages.

## Constraints

- Tokens only: no raw colour, size or duration values in components.
- WCAG AA contrast on both scene tones. Touch targets at least 44 px.
- Everything works with a keyboard; focus is always visible.
- Spacing on the 4 px scale. One breakpoint at 768 px.
- Layers stack by the `--z-*` tokens only.
- Start from a shadcn/ui primitive before writing a new component.
- Empty content shows "Coming soon" / "Sắp có", disabled where it would be a link.

## Sources

- Token list: `docs/design/design-system/tokens.md`.
- Rules: `docs/design/design-system/rules.md`.
- Every animated surface: `docs/design/motion/motion-inventory.md`.
