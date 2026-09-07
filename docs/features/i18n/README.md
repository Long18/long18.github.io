# i18n

Status: In progress (HUD interface strings)

English and Vietnamese strings; live text, not baked textures.

## 1. Scope

| Kind | Location | Status |
|---|---|---|
| HUD interface strings | `src/i18n/en.json`, `src/i18n/vi.json` | Keys for sound, ruler, timeline, language, hints, keys line, gate, dock, loader |
| Content (projects, profile, narrative) | Supabase, per-locale fields | Not in this milestone |
| Non-HUD UI | Same `src/i18n/` files, later keys | Not yet |

`src/i18n/index.ts` exports `Locale`, `I18nKey`, and `t(locale, key)` with English fallback when a Vietnamese key is missing or empty.

`tests/i18n-parity.test.ts` checks both JSON files share one key set with no empty values.

Source for HUD copy: Port `prototypes/layers/20-hud/demo.html` and Port `docs/features/hud/README.md` (read-only reference workspace).

## 2. Rules (from architecture)

- No user-facing string is hardcoded in a HUD component once wired.
- English is required; Vietnamese may be reviewed where not taken from Port approved copy.
- Locale routing and content snapshot parity are follow-up beads.

## Known gaps

- Date and number formatting rules are not written.
- HUD React components do not read `t()` yet (strings only).
- Explore-only hints (`hud.hint.pickProject`) and jump overlay copy are included for parity with the Port HUD behaviour; stage narrative is out of scope.