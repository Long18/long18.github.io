# Tokens

Status: Built

Token values live in `src/styles/tokens.css` as a Tailwind 4 `@theme` block (names match Port `prototypes/shared/tokens.css`). Colours are OKLCH. Nothing imports that file until fpw.3 wires the Vite entry.

## 1. Colour

| Token | Role |
|---|---|
| `--color-ink` | Near-black ink |
| `--color-ink-raised` | Raised ink surface |
| `--color-paper` | Warm paper |
| `--color-paper-sunk` | Recessed paper |
| `--color-accent-soft` | Yellow step 1 |
| `--color-accent` | Yellow step 2 (the one accent) |
| `--color-accent-strong` | Yellow step 3, darkened for 3:1 borders on paper |
| `--color-on-accent` | Text on accent |
| `--color-signal` | Red for errors, limits, live |
| `--color-focus` | Focus ring |
| `--border-ink`, `--shadow-hard`, `--shadow-hard-pressed`, `--radius-card`, `--radius-pill` | Ink surfaces: 2px border, 4px hard shadow (1px pressed with a 3px translate), 16px cards, pill controls |
| `--ui-*`, `--edge-x`, `--edge-y`, `--control-size` | `--ui-*` are the ink-on-paper surface roles for plain and admin pages (fg, fg-muted, surface, surface-hover, border, line, shadow); `--edge-*` and `--control-size` set HUD and control spacing |
| `--lineage-smoky-black`, `--lineage-eerie-black`, `--lineage-onyx`, `--lineage-jet` | The dark ground of v1, v2 and v3 (`public/archive/`), in OKLCH; each line in `tokens.css` cites its version and its original HSL (D47) |
| `--lineage-orange-yellow`, `--lineage-vegas-gold` | The yellow of v1 to v3: the thread through every version, beside v4's `--color-accent` |
| `--lineage-bittersweet`, `--lineage-amber` | v1 to v3's red, and v3's amber dark-mode accent |
| `--lineage-font-v1`, `--lineage-font-v3` | The faces of v1/v2 (Poppins) and v3 (Inter), falling back to `--font-ui` (neither is self-hosted) |
| `--dock-pill`, `--dock-pill-ink` | The HUD dock's call-to-action pill (eerie black, paper text). Were `--zero-dock-*`. The dock's avatar has no background circle (owner, 2026-12-03) |
| `--menu-ink-on-dark`, `--menu-ink-on-light` | Dock menu links over dark and light scenes. Were `--zero-menu-ink-*` |
| `--loader-field-0` … `--loader-field-3` | The loading field, from its yellow glow to the smoky-black edge. Were `--zero-green-*` |
| `--line-on-light`, `--line-on-dark` | Stage lines of stages 1 to 4 on light scenes (smoky black) and dark ones (lineage yellow, 7.5:1 or more on the hall and the stack) |
| `--gate-ring-head` | The circle hint's comet on the gate |
| `--accent-skills`, `--accent-shipped`, `--accent-quest`, `--font-scene-serif`, `--font-scene-label` | The dark plain pages (D53): one lineage accent per About section (amber, bittersweet, yellow); their serif and label faces (Fraunces and Nunito, replacing the trial faces there) |
| `--text-scene-lead`, `--text-scene-version`, `--space-scene-top`, `--space-scene-beat`, `--duration-orbit`, `--duration-orbit-outer`, `--duration-pulse`, `--duration-drift` | The dark plain pages (D53, D85): lead and role lines, a version's name; where the title sits and the gap between beats; About's skill rings, the pulse round the portrait, and the Bayer field's ambient drift |
| `--dither-cell`, `--dither-field`, `--dither-bayer` | Set on `html:has(.plain.zero)` in `zero-page.css` (D85): cell size and the two plain dither assets |
| `--scene-*` | Scene colours of stages 1 to 4 and their gate (D47) and of explore, cards, ink and effects (D48), in `src/styles/scene-tokens.css` as `#rrggbb` because `three` cannot read CSS: `src/styles/scene-palette.ts` mirrors each as a `SCENE_COLOURS` key prefixed by its stage (`pressStart*`, `player*`, `shipped*`, `stack*`, `timeline*`), and `src/styles/scene-rgb.ts` turns a key into shader channels. `tests/styles/scene-palette.test.ts` keeps both sides equal; `tests/styles/scene-literals.test.ts` keeps colour literals out of those stages and the HUD |

## 2. Type

| Token | Face |
|---|---|
| `--font-display` | Fraunces (stand-in for Hobeaux until a full licence exists) |
| `--font-stage-serif`, `--font-stage-script` | Playfair Display and Imperial Script: the stage lines' serif and the key word's swash, in Zero's composition (D51) |
| `--font-ui` | Nunito |
| `--font-label` | Nunito 800, uppercase, tracked |
| `--font-hud-sans`, `--font-title-serif`, `--font-mono` | Zero's trial faces on the HUD and loader (were `--font-zero-*`); to replace with owner faces (`docs/assets/manifest.md`) |

## 3. Motion and space

Durations: 150, 200, 300, 600 ms (0 under reduced motion); page change `--duration-page-out`/`-in`/`-fly`, beat `--duration-beat-in`; curves `--ease-out`, `--ease-in-out`, `--ease-expo`. Rule, enforced by `tests/styles/style-literals.test.ts`: a hex or rgb colour, a `cubic-bezier` or a font family appears only in `tokens.css` (and `fonts.css` for `@font-face`); every other stylesheet reads a token. Code follows the same rule (D48): a colour for `three` or a canvas is a `--scene-*` token mirrored in `SCENE_COLOURS` (`src/styles/scene-palette.ts`), and a timer's duration is a `--duration-*` token mirrored in `DURATIONS` (`src/motion/durations.ts`); `tests/styles/ts-colour-literals.test.ts` enforces the colours. Spacing on a 4 px scale. One breakpoint at 768 px. Stacking via `--z-*` only.

## Known gaps

- `--ui-*`, `--edge-*` and `--control-size` stay as a role layer for the plain pages and admin; they resolve to the ink and paper values above (`--ui-fg` is `--color-ink`, `--ui-surface` is `--color-paper`, `--ui-shadow` is `--shadow-hard`). The owner ruled they are kept, not folded into the base tokens, because plain and admin styles read roles, not colours. A new plain or admin style uses a `--ui-*` role; a new experience style uses the base token. Folding them later is a rename across `plain*.css`, `works*.css`, `project-page*.css` and `admin-shadcn.css`.
- Font `@font-face` rules and self-hosted files are not in `tokens.css`; they land with the asset pipeline.
- `base.css` and stylesheet entry wiring are fpw.3 / later tasks.
