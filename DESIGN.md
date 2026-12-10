# Design contract

Agents read this before touching the interface. When it disagrees with `src/styles/tokens.css`, the tokens win and this file is corrected.

## Product

- **What:** the portfolio of a game developer, as a short interactive experience plus a plain version.
- **For:** recruiters and engineering leads (two minutes, often on a phone); fellow developers (longer, desktop).
- **Jobs:** learn who he is, see what he shipped, see his stack, contact him.
- **Copy:** English and Vietnamese. No hardcoded user-facing strings.
- **Display name:** William. **Full name:** Lê Nguyễn Thành Long. **Role:** Game Engineer.

## Visual system

- **Mood:** two looks, one yellow. The experience keeps Zero's scenes; the plain About, Earlier versions and Your progress pages are a Bayer-dithered lineage field (D53, D85): four stepped colours, hard glass, serif for lines, mono for labels. Works, the project pages and the admin are paper and ink with rounded, friendly type.
- **Tokens:** `src/styles/tokens.css` (`@theme`). Colours in OKLCH. Until that file exists, the names below are the contract.
- **Base:** `--color-ink` (near-black ink), `--color-paper` (warm paper).
- **Accent:** `--color-accent` (yellow, with `-soft` and `-strong` steps), used sparingly. `--color-signal` (red) marks small signals only: an error, a limit, a live state.
- **HUD:** Zero's frosted glass pills and dark dock (`src/styles/zero-hud.css`); ink follows the scene. The dark plain pages draw the same HUD (`PlainHud`).
- **Type:** display Fraunces (`--font-display`); interface Nunito (`--font-ui`); ink labels Nunito at 800 (`--font-label`), uppercase and tracked. Scene lines in Zero's serif (`--font-title-serif`), scene labels in its mono (`--font-mono`); both trial faces to replace before a push. The dark plain pages already set them in Fraunces and Nunito (`--font-scene-serif`, `--font-scene-label`).
- **Accents on the dark plain pages:** each About section takes one lineage colour, amber for skills (`--accent-skills`), bittersweet for the shipped shelf (`--accent-shipped`), yellow for the quest log (`--accent-quest`); the XP bar and quest line mix all three; the field itself is the four lineage steps dithered (D85).
- **Surfaces:** on ink pages, paper pills and cards with `--border-ink` and `--shadow-hard` (`.ink-card`, `.ink-pill`); inside `.hud` the same classes are glass. On the dark plain pages, cards and tiles are dark glass with a hairline that lights yellow on hover.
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

## Craft bar (Impeccable)

From now on, every UI change is held to [Impeccable](https://impeccable.style/): one clear hierarchy, no AI-slop defaults (beige gradients, competing headlines, card-in-card, status-chip soup, vague copy), and polish before hand-off. Prefer `/impeccable critique` or `/impeccable polish` on a surface when the change is visual.

This contract and `src/styles/tokens.css` still win when Impeccable’s generic taste disagrees with Portfolio v4 (paper/ink, Zero glass, Port fidelity).

## Sources

- Token list: `docs/design/design-system/tokens.md`.
- Rules: `docs/design/design-system/rules.md`.
- Every animated surface: `docs/design/motion/motion-inventory.md`.
- Agent craft bar: [impeccable.style](https://impeccable.style/).
