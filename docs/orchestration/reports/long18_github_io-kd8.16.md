# Report — long18_github_io-kd8.16

Status: Done (quick-look sheet and stacked deck follow Port works.js; not committed, bead not closed; see Known gaps)

```
STATUS: pass
BEAD: long18_github_io-kd8.16
FILES:
src/plain/projects-index-page.tsx
src/plain/works/works-card.tsx (quick-look button over the still)
src/plain/works/works-deck-card.tsx (inner flip wrapper, depth, position, back title)
src/plain/works/works-deck.tsx (new)
src/plain/works/works-deck-state.ts (new)
src/plain/works/works-sheet.tsx (new)
src/plain/works/works-client-labels.ts (new)
src/styles/works-deck.css
tests/plain/works-client.test.tsx (new)
tests/plain/projects-pages.test.tsx (one selector: deck__card no longer carries glass)
docs/orchestration/reports/long18_github_io-kd8.16.md (new)
docs/orchestration/reports/README.md (index row)
COMMANDS:
pnpm exec vitest run tests/plain/works-client.test.tsx tests/plain/projects-pages.test.tsx (15 passed)
pnpm run typecheck (ok)
pnpm exec eslint --max-warnings 0 src/plain/works src/plain/projects-index-page.tsx tests/plain (ok)
vite dev + Playwright (system Chrome) at 1440x900: deck Next, Flip, ArrowRight; grid quick look open, Escape; no page errors
METRICS:
- typecheck: pass
- lint: pass
- unit: pass
- verify: skipped (per brief)
NOTES:
- Grid: an invisible full-still button opens a modal dialog (showModal) with the still, category · engine · year, title, headline, summary (left out when it equals the headline), highlight cards, role and the project link. Close button, backdrop click and Escape close it; focus returns to the opener (checked in Chrome).
- Deck: one stack; the current card on top, three peeking at depths 1-3, the rest hidden and inert. Prev/Next buttons, ArrowLeft/ArrowRight on the stack, a swipe over 60px step with wrap-around; Flip button, Enter/Space and a tap flip the top card; stepping unflips. Live face hint and N / total position. Filter change remounts the deck so it resets to the first card.
- Deck math is pure in works-deck-state.ts and unit-tested (vitest runs in node; no DOM library is installed, so interaction is covered by SSR markup tests plus the Chrome run).
- deck__card dropped the glass class: its backdrop-filter flattens preserve-3d and breaks the flip. The existing index test selected `deck__card glass`; that one selector was updated (the test file is outside the brief's edit list).
- Icons: X, ArrowLeft, ArrowRight, RotateCcw from runeicons-react (D26); no text glyphs.
ASK: none
```

## Known gaps

- A no-JS pre-render of every filter is still a separate bead (from the brief).
- Deck flip does not include the next-project flight (from the brief).
- New EN/VI labels (Quick look, Close, Previous/Next project, Flip, face hints, stack label) are in `src/plain/works/works-client-labels.ts`, marked shortcut, because `works-labels.ts` and `src/i18n` were outside the brief. They belong in `src/i18n/messages.ts`; Vietnamese wording needs owner review.
- Not ported from Port works.js: grid tilt toward the pointer and hover clip preview.
- No interaction unit tests (keyboard, swipe, dialog focus): the vitest environment is node and no DOM testing package is installed. Those paths were checked by hand in Chrome only.
- `docs/features/projects/README.md` was not updated (outside the brief's edit list); it does not yet describe the sheet or the stacked deck.
- Reduced motion: the deck and flip transitions are switched off under `prefers-reduced-motion`; the dialog has no motion to reduce.
- Edited `tests/plain/projects-pages.test.tsx` (one selector) although it is not on the brief's edit list.
