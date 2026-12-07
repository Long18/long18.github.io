# Interface rules

Status: Planned

1. Use tokens only; no raw colours, sizes or durations in components. TypeScript included (D48): `three` and canvas colours come from `SCENE_COLOURS` (`src/styles/scene-palette.ts`, a mirror of the `--scene-*` tokens), timer durations from `DURATIONS` (`src/motion/durations.ts`), DOM colours and sizes from a CSS variable. `tests/styles/ts-colour-literals.test.ts` fails on a colour literal in `src/**/*.ts(x)`; its allowlist names the files not yet moved and only shrinks.
2. WCAG AA on both scene tones; touch targets at least 44 px.
3. Keyboard complete; focus always visible.
4. Prefer a shadcn primitive before a new component.
5. Empty fields show "Coming soon" / "Sắp có".
6. Self-starting loops have Pause/Play; none download under reduced motion.

7. Interface icons come from `runeicons-react` (Apache 2.0, outline style, 24 px grid, 2 px stroke), imported by name; no text glyphs (`×`, `≡`) and no hand-drawn SVG for controls. Skill brand marks stay on `simple-icons` (D25); the app mark stays `public/favicon.ico` (D26).
8. Interaction patterns, after Nexvyn UI's components (`ui.nexvyn.dev`): an async control shows idle → pending → done/error in place, keeps its width, never moves focus, and announces the result in a polite live region; menus highlight the item under pointer or arrow key with one moving indicator; a dialog traps focus, closes on Escape and returns focus to its trigger; controls over the canvas take pointer events only on themselves.
9. Motion for state changes is one short crossfade (opacity plus a small scale), never layout-shifting; all of it drops to instant under reduced motion.
10. Project images are always `.ink-photo` (`src/styles/ink.css`): they keep their original colours inside an ink frame (2px ink border, card radius, hard shadow, paper background); no colour filter is applied.

## Known gaps

- Component catalogue is not written yet.
- The colour guard's allowlist still holds the stage 1 to 4 sets (`packages/engine-world/src/sets/{press-start,player,shipped,stack,timeline}/`) and `src/hud/zero-*.ts`; sizes and durations in code are moved by hand, with no test yet.
