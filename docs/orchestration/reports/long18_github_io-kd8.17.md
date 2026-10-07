# Report — long18_github_io-kd8.17

Status: Done (rail highlight, loop Play/Pause, embed poster, carousel controls and media viewer follow Port plain.js; see Known gaps)

```
STATUS: pass
BEAD: long18_github_io-kd8.17
FILES:
src/plain/project-page.tsx (rail and viewer mounted)
src/plain/project/media-frame.tsx (optional locale: viewer opener, loop and embed controls)
src/plain/project/project-block-view.tsx (uses ProjectFigure and ProjectCarousel)
src/plain/project/project-figure.tsx (new)
src/plain/project/project-rail.tsx (new)
src/plain/project/use-rail-current.ts (new)
src/plain/project/loop-video.tsx (new)
src/plain/project/embed-poster.tsx (new)
src/plain/project/project-carousel.tsx (new)
src/plain/project/project-viewer.tsx (new)
src/plain/project/viewer-stage.tsx (new)
src/plain/project/media-steps.ts (new)
src/plain/project/client-labels.ts (new)
src/styles/project-page/gallery.css (carousel track, bar, current slide)
src/styles/project-page/rail.css (aria-current mark)
src/styles/project-page/media-controls.css (new)
src/styles/project-page/viewer.css (new)
src/styles/project-page.css (two @import lines)
tests/plain/project-client.test.tsx (new)
docs/orchestration/reports/long18_github_io-kd8.17.md (new)
docs/orchestration/reports/README.md (index row)
COMMANDS:
pnpm exec vitest run tests/plain/project-client.test.tsx tests/plain/projects-pages.test.tsx (19 passed)
pnpm exec vitest run tests/plain (25 passed)
pnpm exec eslint --max-warnings 0 src/plain tests/plain (ok)
pnpm exec tsc --noEmit (ok)
vite dev + Playwright (system Chrome) at 1440x900 on /projects/heroic-defense/ and /projects/crypto-quest/
METRICS:
- typecheck: pass
- lint: pass
- unit: pass
- verify: skipped (per brief)
NOTES:
- Rail: IntersectionObserver with Port's -45%/-50% root margin sets aria-current on the rail link; CSS marks it in the accent colour. Browser check: #overview marked after scrolling.
- Loops: the video keeps its file in data-src until it nears the viewport (25% margin), pauses when far, and a visitor's Pause holds. Reduced motion or data saver: nothing starts by itself. Button uses runeicons Play/Pause. Browser check: autoplayed near view, Pause left it paused and relabelled Play.
- Embed: poster image and an accent Play button; the player is created only on press (video for .mp4/.webm/.mov/.m4v, iframe otherwise) and takes focus.
- Carousel: track, caption (aria-live), "n / total", Previous/Next buttons, swipe updates the count, advances every 5 s only in view and not hovered, focused or hidden, and not under reduced motion.
- Viewer: one dialog per page; every visible [data-view] frame takes part; counter "01 / 02 · Image", arrow keys, Esc, backdrop click, focus returns to the opener. Browser check: stepped Image to Clip and closed.
ASK: none
```

## Known gaps

- The next-project cover flight is out of this bead (brief).
- Snapshot data has no embed rows and no carousel galleries today; those two paths are covered only by the static-markup test with a modified snapshot, not seen in a browser.
- Client behaviour (observers, timers, dialog) has no automated test: vitest runs in node and no DOM package is installed. Pure parts (wrap, nearest slide, viewer kind, counter, file URL) are unit tested.
- Not ported: the "Clip" badge on moving frames, the GIF poster swap (animation media renders as a looping video here), arrival and drift motion.
- New labels (Play, Pause, Previous, Next, Close, View, Media viewer, kinds) live in src/plain/project/client-labels.ts, marked shortcut, because src/i18n is outside the brief. The Vietnamese strings need owner review.
- src/styles/project-page.css gained two @import lines; it is outside the brief's edit list but nothing else loads the new stylesheets.
- docs/features/projects/README.md was not updated (outside the brief's edit list).
