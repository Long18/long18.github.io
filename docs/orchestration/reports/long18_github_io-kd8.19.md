Status: fail (code changed, checks not run)

FILES: src/plain/project/media-steps.ts, src/plain/project/use-arrival.ts, src/plain/project/use-drift.ts, src/plain/project/use-next-flight.ts, src/styles/project-page/motion.css

COMMANDS: none. `pnpm exec tsc`, `pnpm exec eslint` and `bd show` were denied: the session had no permission surface.

METRICS:
- typecheck: not run
- lint: not run
- unit: not run
- verify: skipped

NOTES:
- Arrival: v4 added `is-waiting` from a React effect, after the prerendered page had painted, so content showed, vanished and faded back. Port hides `.js [data-arrive]` from first paint and adds `is-in`. motion.css now hides `[data-arrive]` under `@media (scripting: enabled)` and `use-arrival.ts` adds `is-in`, with the same 80 ms stagger and `-10%` bottom margin.
- Arrival fallbacks: under reduced motion, or with no IntersectionObserver, every item gets `is-in` at once. Port has no fallback for a missing observer.
- Drift, arrival and flight now stop only for `prefers-reduced-motion`, as Port's plain.js does. Before, they also stopped for data saver through `motionAllowed`. `motionAllowed` keeps data saver for autoplay, the carousel and the viewer.
- Drift maths, speeds, the 0.4 narrow softening and the 1.5-viewport cut-off already matched Port. Not changed.
- Next-project flight already matched Port: cover rect to hero rect at scroll 0, ink veil, `--duration-arrive`, `cubic-bezier(0.65, 0, 0.35, 1)`. v4 also skips Alt-click, navigates if the animation rejects, and clears on `pageshow`. Port does none of these. Left as they are.

ASK: none

## Known gaps

- Type check, lint, unit tests, `pnpm verify` and a browser check were not run. Arrival, drift and the flight were not seen working.
- If the bundle fails to load while scripting is on, `[data-arrive]` content stays hidden. Port's `.js` class carries the same risk. Browsers without the `scripting` media feature skip the fade and show content at once.
- Port's full-bleed figure, where an `img[data-speed]` drifts inside a clipped `.frame.bleed` at scale 1.16, has no v4 equivalent. No documented content field selects it. `width: 'full'` on a block is not documented as full-bleed, so nothing was mapped.
- No unit test covers `reducedMotion` or the arrival classes.
