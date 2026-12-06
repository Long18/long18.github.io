# Hobeaux Display Font Licence Decision

Status: Pending owner decision

## Current State

- **Active display font**: Fraunces Variable (`--font-display` in `src/styles/tokens.css`)
- **Stand-in for**: Hobeaux (commercial display typeface by Éric de Berranger / Colophon Foundry)
- **Fraunces licence**: SIL OFL 1.1 — `public/fonts/LICENSE-fraunces.txt`
- **Hobeaux status**: Only a Demo/Trial file exists locally; no commercial licence purchased; does not ship
- **Test guard**: `tests/styles/style-literals.test.ts` § "display font" asserts Fraunces in tokens, `@font-face` rules, and canvas stack; asserts no Hobeaux file in `public/fonts/`

## Options

| Option | Action | Cost | Notes |
|---|---|---|---|
| **Keep Fraunces** | Continue with Fraunces Variable as the permanent display face | $0 | Fraunces is a high-quality variable serif with Vietnamese support (latin, latin-ext, vietnamese subsets already built). Already tested and shipping. |
| **Purchase Hobeaux** | Buy commercial licence from Colophon Foundry, replace Fraunces with Hobeaux in tokens, fonts, and canvas | Licence fee (per Colophon pricing: desktop + web) | Hobeaux is the originally intended display face for its distinctive copperplate-inspired forms. Would require new subset builds (latin, latin-ext, vietnamese), new `@font-face` rules, token updates, and test updates. |

## Decision Criteria

1. **Visual fit**: Hobeaux was chosen for its copperplate/script-leaning display character that pairs with the stage lines' Playfair Display + Imperial Script tier (D51). Fraunces is a more conventional transitional serif.
2. **Language support**: Both need Vietnamese. Fraunces subsets already exist; Hobeaux would need custom subsetting.
3. **Budget**: Fraunces is free (OFL); Hobeaux requires a paid licence.
4. **Maintenance**: Keeping Fraunces means zero font work. Switching means rebuilding subsets, updating `fonts.css`, `tokens.css`, `display-font.ts`, tests, and the asset manifest.

## Recommendation

**Keep Fraunces Variable as the permanent display font.**

Rationale:
- Fraunces Variable is a capable, well-hinted variable font with full Vietnamese coverage already produced and tested.
- The visual difference is marginal for the portfolio's use case (headlines, display text, canvas titles).
- Zero ongoing cost and zero font-engineering work.
- The stage lines already use Playfair Display + Imperial Script (both OFL) for the serif/script tier, giving the typographic system a licensed, coherent free-licence foundation.

## If Owner Chooses Hobeaux

If the owner decides to purchase Hobeaux:
1. Purchase the appropriate desktop + web licence from Colophon Foundry.
2. Generate WOFF2 subsets for latin, latin-ext, vietnamese.
3. Add `@font-face` rules in `src/styles/fonts.css` (three subsets, same pattern as Fraunces).
4. Update `--font-display` in `src/styles/tokens.css` to `'Hobeaux Variable'` (or the licensed family name).
5. Update `src/engine/world/display-font.ts` canvas stack.
6. Update `tests/styles/style-literals.test.ts` assertions.
7. Add Hobeaux licence file to `public/fonts/LICENSE-hobeaux.txt`.
8. Update this decision document and `docs/assets/manifest.md`.

## Known gaps

- Owner decision pending (keep Fraunces or purchase Hobeaux).
- If Hobeaux is chosen: subset generation, licence verification, `fonts.css`, `tokens.css`, `display-font.ts`, test updates, and manifest update needed before next deploy.
