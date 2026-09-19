# HUD

Status: In progress (root shell, gate, hint, loader, a11y overlays)

Sound, language, ruler, timeline, gate hint, dock and menus over the experience.

## 1. Built

| Piece | Path |
|---|---|
| HUD root | `src/hud/hud-root.tsx` |
| Gate hold control | `src/hud/gate/hud-gate.tsx` |
| Hint line | `src/hud/gate/hud-hint.tsx` |
| Loader counter | `src/hud/gate/hud-loader.tsx` |
| Dock | `src/hud/dock/hud-dock.tsx` — home mark is `/favicon.ico`, not a letter |
| Canvas text alternative | `src/hud/a11y/hud-stage-alternative.tsx` |
| Stage change announcer | `src/hud/a11y/hud-stage-announcer.tsx` |
| One-time plain offer | `src/hud/a11y/hud-plain-offer.tsx` |

`HudRoot` renders `<div class="hud">` with `data-state` (`loading` \| `gate` \| `running`), `data-gate` (`shown` \| `hidden`), and `data-tone` from the engine snapshot via `useSnapshot`.

`HudGate`, `HudHint`, and `HudLoader` take `{ store, locale }`, read the snapshot with `useSnapshot`, and dispatch intents from the gate button. `HudRoot` composes every control: sound, ruler (wide) or timeline (narrow) and language along the top, gate in the centre, hint above the dock, loader bottom-left, dock bottom-centre, plus sr-only stage alternative and live region announcer and the dismissible plain offer (centred under the top row at every width). It holds the locale, resolved from the URL and the remembered choice (`src/i18n/initial-locale.ts`). The live region numbers stages like the ruler's LV labels (gates are not counted). The experience canvas is `aria-hidden` in `src/app.tsx`; the alternative block carries the stage name and plain link.

- Do not place the plain offer above the dock on narrow screens: it covers the hint at `bottom-[120px]`.
- Do not number announcements by `stageIndex + 1`: the ruler skips gates, so the spoken and shown levels disagree.

## 2. Scope

Sound, language, ruler, timeline, and dock follow Port `docs/features/hud/README.md` in later beads.

## Known gaps

- No on-screen keys line or gate idle tip.
- `data-state` does not yet expose a `menu` phase (menu is not in the engine snapshot).
