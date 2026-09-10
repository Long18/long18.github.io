# HUD

Status: In progress (root shell, gate, hint, loader)

Sound, language, ruler, timeline, gate hint, dock and menus over the experience.

## 1. Built

| Piece | Path |
|---|---|
| HUD root | `src/hud/hud-root.tsx` |
| Gate hold control | `src/hud/gate/hud-gate.tsx` |
| Hint line | `src/hud/gate/hud-hint.tsx` |
| Loader counter | `src/hud/gate/hud-loader.tsx` |

`HudRoot` renders `<div class="hud">` with `data-state` (`loading` \| `gate` \| `running`), `data-gate` (`shown` \| `hidden`), and `data-tone` from the engine snapshot via `useSnapshot`.

`HudGate`, `HudHint`, and `HudLoader` take `{ store, locale }`, read the snapshot with `useSnapshot`, and dispatch intents from the gate button. `HudRoot` composes every control: sound, ruler (wide) or timeline (narrow) and language along the top, gate in the centre, hint above the dock, loader bottom-left, dock bottom-centre. It holds the locale (browser language on first load).

## 2. Scope

Sound, language, ruler, timeline, and dock follow Port `docs/features/hud/README.md` in later beads.

## Known gaps

- `data-tone` follows `sceneTone`, but no HUD token switches on it yet, so controls keep the dark-scene colours on light stages.
- The locale is not remembered and not in the URL.
- No on-screen keys line or gate idle tip.
- `data-state` does not yet expose a `menu` phase (menu is not in the engine snapshot).
