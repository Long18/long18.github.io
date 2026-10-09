# Interface rules

Status: Planned

1. Use tokens only; no raw colours, sizes or durations in components.
2. WCAG AA on both scene tones; touch targets at least 44 px.
3. Keyboard complete; focus always visible.
4. Prefer a shadcn primitive before a new component.
5. Empty fields show "Coming soon" / "Sắp có".
6. Self-starting loops have Pause/Play; none download under reduced motion.

7. Interface icons come from `runeicons-react` (Apache 2.0, outline style, 24 px grid, 2 px stroke), imported by name; no text glyphs (`×`, `≡`) and no hand-drawn SVG for controls. Skill brand marks stay on `simple-icons` (D25); the app mark stays `public/favicon.ico` (D26).
8. Interaction patterns, after Nexvyn UI's components (`ui.nexvyn.dev`): an async control shows idle → pending → done/error in place, keeps its width, never moves focus, and announces the result in a polite live region; menus highlight the item under pointer or arrow key with one moving indicator; a dialog traps focus, closes on Escape and returns focus to its trigger; controls over the canvas take pointer events only on themselves.
9. Motion for state changes is one short crossfade (opacity plus a small scale), never layout-shifting; all of it drops to instant under reduced motion.
10. Project images are always `.ink-photo` (`src/styles/ink.css`): the `ink-duotone` SVG filter (`InkDuotoneFilter`, rendered once in `src/app/app-routes.tsx`) prints them in ink and paper, with an ink border and card radius; it stays on under tier `low`.

## Known gaps

- Component catalogue is not written yet.
