# Motion inventory

Status: Draft

One row per animated surface. Columns: surface, trigger, duration token, reduced-motion behaviour.

| Surface | Trigger | Duration | Reduced motion |
|---|---|---|---|
| Stage beat lines | Beat window opens and closes | `revealLines` 0.9 s per line (0.1 s stagger) in, `--duration-slow` fade out | End state at once |
| Stage title corner | Stage mounts | kicker `scrambleTo` 0.7 s, name `revealLines`, counter `revealImage` from the left | End state at once |
| Loader word and unit line | Loading, and again when it ends | `scrambleTo` 1.1 s (0.6 s on exit), `revealLines` | End text, no tween |
| Beat skew | Scroll speed | `--scroll-velocity` (-1..1) times 3 degrees | Not written |
| Explore cursor chip | Pointer over a pin | `followPointer` 0.35 s expo lag, title `scrambleTo` 0.5 s | Jumps to the pointer, text at once |
| Next project | Click Next on a project page | `--duration-fly` View Transition `project-cover`, waits for the hero picture (1.5 s cap) | Instant |
| Works card to project hero | Click a project link on any plain page | `--duration-fly` View Transition `project-cover` | Instant |
| Works cursor chip | Pointer over a card | `followPointer` 0.35 s lag, title `scrambleTo` 0.5 s | Jumps, text at once |
| Works card picture | Card scrolls into view | `revealImage` 1 s | End state |
| Explore card to project hero | Open the project | `--duration-fly` (View Transition `project-cover`) | Instant |
| Stage curtain | A stage arrives after a paper handover | title `scrambleTo` 0.7 s on the veil, gone after 1.4 s; opacity follows `--cover-veil` | Hidden |
| Loader curtain | Phase leaves `loading` | `--duration-curtain` after `--duration-slow` | Panel hidden at once |
| Project cover flight | Page change | `--duration-fly` | Instant |
| Card floor entry (Works Cards, Explorer) | Layout opens; the Explorer replays it each time Stage 5 comes back into view | cards stand on their far edge, then fall flat in a wave nearest first: `--duration-arrive` per card, ~3 s in all, only the nearer cards | Cards lie flat at once |
| Card floor pan | Drag, sideways swipe, arrow keys | inertia decays 0.93 per 60fps frame; a card lifts 28 px on hover over `--duration-slow` | No glide after a flick; hover lift stays (`--duration-slow` is 0) |
| Card floor: card open | Pick a card; Close, Escape or the backdrop | card flies to the middle and stands up (`--duration-fly`), pills fade in at 60% of it; flip `--duration-arrive` | Instant |
| Card floor: folded picture | Opened card has a tall picture | panels swing open one after another over `--duration-arrive` (second after 50%, third after 90%) | Unfolded at once |
| Page change curtain | Page change | old page dims over `--duration-page-out`; new page opens bottom to top (clip-path) over `--duration-fly` with `--ease-expo` | Instant |
| Plain page title | Page mounts | `revealImage` clip from the bottom, 0.9 s, no zoom (`PlainPageFrame`) | End state |
| Project figure picture | Figure scrolls into view | `revealImage` 1 s with the figure's fade (`useArrival`) | End state |
| Media load reveal (`MediaLoadReveal`) | Image `load` or video `loadeddata` | Canvas cell dissolve ~900 ms (`DISSOLVE_MS`), four distance variants from seed hash | Paper fill until loaded, then media at once; no canvas |

Helpers for the next rows live in `src/motion/` (D38): `revealLines` (line mask rise), `scrambleTo` (title scramble), `revealImage` (clip-path open with settle), `flipTransform` (cover flight box maths). Media file load uses `src/components/media-load-reveal/` (D87), separate from scroll entrance. Each surface that uses one is added here when it lands.

## Known gaps

- Loader, stage curtain, text reveals and Explore hover rows follow with beads S3 to S7.
