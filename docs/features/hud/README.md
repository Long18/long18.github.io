# HUD

Status: In progress (root shell, gate, hint, loader, dock menu, contact dialog, a11y overlays)

Sound, language, ruler, timeline, gate hint, dock and menus over the experience.

## 1. Built

| Piece | Path |
|---|---|
| HUD root | `src/hud/hud-root.tsx` |
| Gate hold control | `src/hud/gate/hud-gate.tsx` |
| Hint line | `src/hud/gate/hud-hint.tsx` |
| Loader counter | `src/hud/gate/hud-loader.tsx` |
| Dock | `src/hud/dock/hud-dock.tsx` — home mark is `/favicon.ico`, jumps to the first stage |
| Dock menu | `src/hud/dock/hud-menu.tsx` — plain routes, résumé when the snapshot has a URL, language on narrow |
| Contact dialog | `src/panels/contact/contact-dialog.tsx` — profile email and links, muffle event, focus trap |
| Canvas text alternative | `src/hud/a11y/hud-stage-alternative.tsx` |
| Stage change announcer | `src/hud/a11y/hud-stage-announcer.tsx` |
| One-time plain offer | `src/hud/a11y/hud-plain-offer.tsx` |

`HudRoot` renders `<div class="hud">` with `data-state` (`loading` \| `gate` \| `running` \| `menu`), `data-gate` (`shown` \| `hidden`), and `data-tone` from the engine snapshot via `useSnapshot`. `menu` is set when the dock menu is open.

`HudGate`, `HudHint`, and `HudLoader` take `{ store, locale }`, read the snapshot with `useSnapshot`, and dispatch intents from the gate button. `HudRoot` composes every control: sound, ruler (wide) or timeline (narrow) and language along the top, gate in the centre, hint above the dock, loader bottom-left, dock bottom-centre, plus sr-only stage alternative and live region announcer and the dismissible plain offer (centred under the top row at every width). It holds the locale, resolved from the URL and the remembered choice (`src/i18n/initial-locale.ts`). The live region numbers stages like the ruler's LV labels (gates are not counted). The experience canvas is focusable with `role="application"` and a label (keyboard: Enter/Space pokes the subject, arrows turn it); the sr-only alternative block carries the stage name and plain link.

- Do not put `aria-hidden` on the canvas: it is focusable now, and a hidden focusable element is an accessibility violation.

- Do not place the plain offer above the dock on narrow screens: it covers the hint at `bottom-[120px]`.
- Do not number announcements by `stageIndex + 1`: the ruler skips gates, so the spoken and shown levels disagree.

## 2. Scope

Sound, language, ruler, and timeline follow Port `docs/features/hud/README.md` in later beads.

- Do not make the opening gate's hold button keyboard-only to give the drawing layer the pointer: D19 requires the hold for every input, and touch users would be forced to draw.

## Known gaps

- No on-screen keys line or gate idle tip.
