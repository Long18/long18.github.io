# HUD

Status: Draft (Zero University's glass HUD per D41; the ink chrome of `docs/design/stages-redesign.md` §5 is replaced; owner has not yet accepted the shots)

Sound, language, ruler, timeline, hold gate, hint, keys line, dock and menu over the experience.

Look (D41, `src/styles/zero-hud.css`, loaded after the ink styles): frosted glass pills, the dock as a glass track holding a yellow logo circle with the owner's mark (D47), a dark call-to-action pill and a white menu circle, a mono ruler that counts `-100 BZ` to `0 BZ`, and a mono scroll cue (label over a thin sliding line, no pill; not shown on Explore, D72). Ink is light on the dark stages (2 and 3, `sceneTone: 'dark'`) and dark on the light ones. The keyboard line stays for assistive tech but is visually hidden. Zero's typefaces (PP Supply Mono for labels and the ruler, STK Bureau Serif for the centred stage lines; `fonts.css`, `--font-mono`, `--font-zero-serif`) and its hand cursor (`zero-cursor.tsx`: the 3x2 `cursors_atlas.webp`, arrow, pointer, grab and grabbed, text; off on touch screens) are in. The hold gates are Zero's 88 px glowing disc with two pulsing rings, a progress ring that fills clockwise from 12 o'clock and `TAP HOLD` beside it (`zero-hold.css`). Copy and layout follow Zero 1:1 (D43): the dock reads `Join Beta` with Zero's logo in the green circle, Zero's beta note above the dock is left out (owner, 2026-11-27), the XP pill sits in the top-right corner with Zero's star icon, and the language pill is hidden (the plain pages keep both languages). The dock menu opens with Zero's morph (`zero-dock.css`): 0.65 s on Zero's osmoNav curve (`--ease-osmo`), the track 104 px wider and grown to the menu, the burger's two 16 x 1.6 bars crossing into an X (back.out, 0.05 s late), the links rising from a line below 30 ms apart in Zero's serif at 28 px; it closes in Zero's quicker reverse (links 0.25 s, track 0.45 s power3.inOut, bars 0.3 s power3.in), and the closed links leave the tab order. The links stay the owner's (About, Projects, Résumé, Earlier versions), not Zero's. Not built: the links' hover roll and the dock's morph into the email field.

## 1. Built

| Piece | Path |
|---|---|
| HUD root | `src/hud/hud-root.tsx` (state attributes from `src/hud/hud-view.ts`) |
| Hold gate | `src/hud/hud-gate.tsx`, fill maths in `src/hud/gate-meter.ts` |
| Hint line | `src/hud/hud-hint.tsx` |
| Keys line | `src/hud/hud-keys.tsx` |
| Loader | `src/hud/hud-loader.tsx`, `src/hud/loader-coins.tsx`, `src/hud/loader-scribble.tsx` |
| Dock and menu (links to About, Projects, Resume, Earlier versions: the plain pages that carry the lists the scene no longer shows). `DockView` draws it from props; `HudDock` feeds it the store and the router's links, `PlainHud` (D53) local state and plain anchors on the dark plain pages; Résumé opens the profile's `resume_url`, else About's quest log (`/about/#resume`) | `src/hud/dock-view.tsx`, `src/hud/hud-dock.tsx`, `src/plain/plain-hud.tsx` |
| Ruler (wide) | `src/hud/hud-ruler.tsx` |
| Timeline (narrow) | `src/hud/hud-timeline.tsx` |
| Language, sound | `src/hud/hud-language.tsx`, `src/hud/hud-sound.tsx` |
| Chrome styles | `src/styles/hud-top.css`, `hud-ruler.css`, `hud-dock.css`, `hud-draw.css`, `hud-hint.css`, `press-start.css` |
| Stage bar (D72): one glass row under the sound button with "See all projects →" on Shipped (key `stage.shipped.all-projects`) and Explore (`explore.allProjects`), both to the locale's `/projects/` through `src/app/use-page-navigate.ts`, and Explore's `Cards \| Map` switch; there is no list overlay in the experience (the project links stay in the DOM for keyboard and screen readers) | `src/panels/projects-link.tsx`, `src/panels/explore-view-switch.tsx`, `src/styles/stage-bar.css` |
| Stage text (beats) | `src/panels/stage-layer.tsx`, `src/styles/content-layer.css`, `src/styles/explore-layer.css` (see `docs/features/stages/README.md` § 6a) |

Every control is an `.ink-pill` or `.ink-card` from `src/styles/ink.css` (paper fill, 2px ink border, hard shadow, pressed state). Tips use the accent fill with an ink border. The keys line and the hint are `.ink-label` text. Nothing reads a `--hud-*` variable; layout insets are `--edge-x`, `--edge-y`, `--control-size`. Plain and admin pages read `--ui-*` surface tokens from `src/styles/tokens.css`.

The hold pill sends `holdStart` on pointer down, Space or Enter, and `holdEnd` on release, pointer leave, cancel or blur. Between stages the visible text is short (`hud.gate.holdContinue`); the long sentence is the `aria-label`.

- Do not drop `onBlur` from the hold pill: a keyboard hold latches when focus leaves while a key is down.
- Do not put the long continue sentence in the visible pill text: it overflows at 500 px.
- Do not give the hold pill a width or padding at a breakpoint: it is a circle by its fixed size, so a narrow `min-width` stretches it into an oval and pushes `TAP HOLD` off the screen.
- Do not leave the XP pill in the top row at 768 px or narrower: the timeline fills that row, so the pill covers the last stages and the `BZ` count. It drops under the row (`src/styles/zero-title.css`).
- Do not bring back a drawing-only gate: the pill must stay operable by pointer, Space and Enter.
- Do not put the stage bar at the XP pill's height at 768 px or narrower: the pill drops under the timeline there, so the bar starts one row lower (`src/styles/stage-bar.css`) or the two overlap.
- Do not give the stage bar its own colours: `.stage-bar` takes the HUD's glass and ink variables from `zero-hud.css`, so it turns light on the dark stages with the rest of the HUD.
- Do not try to raise the hand cursor or the consent banner over a modal `<dialog>` with z-index: `showModal()` puts the dialog in the top layer and makes the page inert, so they would sit under it and the banner would not take clicks. `liftOverModal` (`src/lib/lift-over-modal.ts`) moves both roots into the open modal and back; close a modal in a layout effect (`floor-open.tsx`) so they return before React removes it.
- Do not hold a gate for a fixed time in an e2e test: stage hold lengths live in `src/engine/core/segments.ts` and change; hold until the stage changes (`tests/e2e/scroll-through.spec.ts`).

## Known gaps

- No contact dialog exists yet; the dock "Get in touch" action is a `mailto:` link.
- The language and ruler tips from the older shell are not built.
- The blur-releases-hold rule is checked by hand; core has no DOM test for it.
