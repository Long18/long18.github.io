# Report — long18_github_io-kd8.13

Status: Done (index and detail follow the Port plain prototypes; see Known gaps)

```
STATUS: pass
BEAD: long18_github_io-kd8.13
FILES:
src/plain/projects-index-page.tsx
src/plain/project-page.tsx
src/plain/plain-page-frame.tsx (optional level line above the title)
src/plain/project/media-frame.tsx (new)
src/plain/project/project-facts.ts (new)
src/plain/project/project-intro.tsx (new)
src/plain/project/project-next.tsx (new)
src/plain/project/project-block-view.tsx
src/plain/project/project-section.tsx
src/plain/works/works-item.ts (new)
src/plain/works/works-show.tsx (new)
src/plain/works/works-deck-card.tsx (new)
src/plain/works/pill-icon.tsx (new)
src/plain/works/works-card.tsx
src/plain/works/works-toolbar.tsx
src/plain/works/works-labels.ts
src/styles/project-page.css
src/styles/works.css
tests/plain/projects-pages.test.tsx
docs/orchestration/reports/long18_github_io-kd8.13.md (new)
docs/orchestration/reports/README.md (index row)
COMMANDS:
pnpm exec vitest run tests/plain (9 passed)
pnpm exec eslint --max-warnings 0 src/plain tests/plain (ok)
pnpm exec tsc --noEmit (ok)
vite dev + Playwright (system Chrome) screenshots at 1440 and 500: /projects/ (showcase, grid, deck), /projects/heroic-defense/, /projects/amakara/; no page errors
METRICS:
- typecheck: pass
- lint: pass
- unit: pass
- verify: skipped (per brief)
NOTES:
- Index: Port toolbar (glass category group with counts, layout group with runeicons), live "N projects" count, Showcase articles (number, headline, tags, media with caption, text panel with role/outcome, highlight cards), Grid cards (number badge, year, two-line summary, tags, View), Deck cards. Category and layout switch in place (state plus history.replaceState); every pill is still a real link.
- Detail: level line (number, category, timeline), N / total, section chips, hero or Coming soon poster, intro with lead, store/site/source links and facts panel (Role, Team, Timeline, Engine, Technology, Result), numbered sections, blocks (cards, stats, quote, prose, media, gallery collage/row/columns, carousel as a scroll-snap strip), FIG. numbering through a CSS counter, The story fallback, next project with cover, Works/Top, edge rail.
- Ink theme scoped to .plain.works and .plain.project; other plain pages keep the paper look.
- All copy comes from the snapshot. New labels (facts, Next project, The story, FIG.) are EN/VI in works-labels.ts because src/i18n is outside the brief.
- Icons are runeicons-react (D26), not text glyphs; Port's ← → ↗ glyphs were replaced.
ASK: none
```

## Known gaps

- Query filters without JavaScript: the pre-rendered /projects/ ignores ?cat= and ?layout= on GitHub Pages; with JavaScript the page reads the query and switches in place. A no-JS plan (pre-render all layouts and hide with CSS, or pre-render /projects/<cat>/ pages) is not done.
- Not ported from Port: quick-look sheet, media viewer dialog, play/pause buttons, grid hover video preview, deck stack-and-flip with arrow keys (the deck is a snap strip that shows front and back together), carousel buttons and counter, embed play poster, arrival and drift motion, rail highlight for the current section. These need a client enhancer; none exists in src/plain yet.
- docs/features/projects/README.md was not updated (outside the brief's edit list). It still names files that do not exist (project-links.tsx, project-years.ts, src/styles/project-page/**, enhance/enhance-project-page.ts) and calls the gallery a wrapping row.
- src/styles/project-page.css is about 500 lines, over the 200-line split rule; splitting it into src/styles/project-page/** needs that folder, which is outside the brief.
- Labels live in src/plain/works/works-labels.ts (marked shortcut); they belong in src/i18n/messages.ts.
- Snapshot data is thin: most projects have no role (shows Coming soon), several have no cover, and the Team row shows team_note verbatim, which can be long.
