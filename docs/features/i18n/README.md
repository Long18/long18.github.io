# i18n

Status: In progress (HUD strings + locale routing)

English and Vietnamese strings; live text, not baked textures.

## 1. Scope

| Kind | Location | Status |
|---|---|---|
| HUD interface strings | `src/i18n/en.json`, `src/i18n/vi.json` | Keys for sound, ruler, timeline, language, hints, keys line, gate, dock, loader |
| Content (projects, profile, narrative) | Supabase, per-locale fields | Not in this milestone |
| Non-HUD UI | Same `src/i18n/` files, later keys | Partial (plain pages and panels use `t()` where wired) |

`src/i18n/index.ts` exports `Locale`, `I18nKey`, and `t(locale, key)` with English fallback when a Vietnamese key is missing or empty.

`scripts/check-i18n.mjs` (part of `pnpm verify`) compares `en.json` and `vi.json`: a Vietnamese-only key fails; an English-only key prints a warning and falls back at runtime; empty English HUD strings fail. It also walks the committed content snapshot fixture (or notes a generated runtime snapshot) and warns when a non-empty English content field has no Vietnamese copy.

`tests/i18n-parity.test.ts` covers runtime `t()` fallback and catalogs loaded in unit tests. `tests/scripts/check-i18n.test.ts` covers the verify script helpers.

Source for HUD copy: Port `prototypes/layers/20-hud/demo.html` and Port `docs/features/hud/README.md` (read-only reference workspace).

## 2. Rules (from architecture)

- No user-facing string is hardcoded in a HUD component once wired.
- English is required; Vietnamese may be reviewed where not taken from Port approved copy.
- English is the fallback for a missing Vietnamese string; a missing English string fails `check-i18n`.
- `node scripts/check-i18n.mjs` runs after `check-docs` inside `pnpm verify`.
- URL locale: `/` (and English paths) vs `/vi/` prefix for Vietnamese. `localeFromPath`, `pathForLocale`, and `initialLocale` live under `src/i18n/`.
- Explicit locale choice is stored in `localStorage` key `portfolio.locale` (`readStoredLocale` / `writeStoredLocale`).
- Experience HUD: `HudRoot` runs `initialLocale` once (redirect via `history.replaceState`, keeping `location.search`), switches locale in place with `pathForLocale` (no reload; stage progress unchanged), and sets `document.documentElement.lang`.
- `check-i18n` warns on missing Vietnamese copy in content rows but does not yet read Supabase live rows outside the fixture unless a generated snapshot exists at verify time.

## Known gaps

- Date and number formatting rules are not written.
- HUD components read `t(locale, key)` throughout `src/hud/**` (gate, dock, ruler, hints, loader, keys line, gate tip, a11y overlays).
- Pre-rendered plain pages link locales with normal `<a href>` navigation; they do not yet write `portfolio.locale` on click (static HTML has no inline handler).
- Explore-only hints (`hud.hint.pickProject`) and jump overlay copy are included for parity with the Port HUD behaviour; stage narrative is out of scope.