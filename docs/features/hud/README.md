# HUD

Status: Draft (greenfield shell from Port layer 20; owner accepted the 1440 compare on 2026-11-23)

Sound, language, ruler, timeline, gate hint, dock and menus over the experience.

## 1. Built

| Piece | Path |
|---|---|
| HUD chrome (dock, hint, keys) | `src/styles/hud.css` — Port layer 20 measurements and upper-case hint/keys |
| HUD root | `src/hud/hud-root.tsx` |
| Gate hold control | `src/hud/gate/hud-gate.tsx` |
| Hint line | `src/hud/gate/hud-hint.tsx` |
| Loader counter | `src/hud/gate/hud-loader.tsx` |
| Keys line policy | `src/hud/gate/keys-key.ts` — visibility and `t()` key from phase and pointer |
| Gate idle tip | `src/hud/gate/hud-gate-tip.tsx`, `src/hud/gate/gate-tip-policy.ts` |
| Dock | `src/hud/dock/hud-dock.tsx` — yellow `L` home mark (Port shell), dark “Get in touch” bar, paper menu button |
| Dock menu | `src/hud/dock/hud-menu.tsx` — plain routes, résumé when the snapshot has a URL, language on narrow |
| Contact dialog | `src/panels/contact/contact-dialog.tsx` — profile email and links, muffle event, focus trap |
| Canvas text alternative | `src/hud/a11y/hud-stage-alternative.tsx` |
| Stage change announcer | `src/hud/a11y/hud-stage-announcer.tsx` |
| One-time plain offer | `src/hud/a11y/hud-plain-offer.tsx` |
| Ruler (wide) | `src/hud/ruler/hud-ruler.tsx` — tick track with a single active LV label; jump row on hover/focus |
| Ruler jump tip | `src/hud/ruler/hud-ruler-tip.tsx`, `src/hud/ruler/ruler-tip-policy.ts` — beside the ruler after 4 s in `running`, at most three times per visit, hidden after a jump |
| Language mismatch tip | `src/hud/tips/hud-language-tip.tsx`, `src/hud/tips/language-tip-policy.ts` — beside the language pill on wide screens when the browser locale disagrees with the page |
| Shared control tip chrome | `src/hud/tips/hud-control-tip.tsx`, `src/hud/tips/visit-tip-cap.ts` — polite status region, session cap, reduced-motion slide |
| Timeline (narrow) | `src/hud/ruler/hud-timeline.tsx` |

`HudRoot` renders `<div class="hud">` with `data-state` (`loading` \| `gate` \| `running` \| `menu`), `data-gate` (`shown` \| `hidden`), and `data-tone` from the engine snapshot via `useSnapshot`. `menu` is set when the dock menu is open.

`HudGate`, `HudHint`, and `HudLoader` take `{ store, locale }`, read the snapshot with `useSnapshot`, and dispatch intents from the gate button. `HudRoot` composes every control: sound, ruler (wide) or timeline (narrow) and language along the top, gate in the centre, hint above the dock, loader bottom-left, dock bottom-centre, plus sr-only stage alternative and live region announcer and the dismissible plain offer (centred under the top row at every width). It holds the locale, resolved from the URL and the remembered choice (`src/i18n/initial-locale.ts`). The live region numbers stages like the ruler's LV labels (gates are not counted). The experience canvas is focusable with `role="application"` and a label (keyboard: Enter/Space pokes the subject, arrows turn it); the sr-only alternative block carries the stage name and plain link.

- Do not put `aria-hidden` on the canvas: it is focusable now, and a hidden focusable element is an accessibility violation.

- Do not place the plain offer above the dock on narrow screens: it covers the hint at `bottom-[120px]`.
- Do not number announcements by `stageIndex + 1`: the ruler skips gates, so the spoken and shown levels disagree.

## 2. Scope

Sound and language polish follow Port `docs/features/hud/README.md` in later beads.

- Do not bring back a drawing-only gate: the hold pill (`src/hud/hud-gate.tsx`) must stay operable by pointer, Space and Enter, or touch and keyboard users cannot pass the gate.

## 7. Tips beside controls (Port §6)

Ruler and language tips follow the gate idle tip pattern (`gate-tip-policy.ts`): `sessionStorage` caps at three shows per visit, a 4 s idle timer, `role="status"` / `aria-live="polite"`, and the tip hides as soon as the control is used. Strings use `tips.*` keys in `src/i18n`. Reduced motion skips the slide-in animation (`use-prefers-reduced-motion.ts`). The language tip mounts only beside the wide-screen language pill in `hud-root.tsx`; narrow uses the menu entry without a second tip.

## Known gaps

- Language tip is not shown next to the language control inside the narrow dock menu.
