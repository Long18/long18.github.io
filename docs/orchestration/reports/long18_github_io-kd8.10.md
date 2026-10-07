# Report — long18_github_io-kd8.10

Status: Done

STATUS: pass
BEAD: long18_github_io-kd8.10
FILES: src/plain/plain-document.tsx, src/plain/plain-screen.tsx, src/plain/plain-page-frame.tsx, src/plain/projects-index-page.tsx, src/plain/project-page.tsx, src/plain/project/project-section.tsx, src/plain/works/works-query.ts, src/plain/works/works-toolbar.tsx, src/plain/works/works-card.tsx, src/plain/works/works-labels.ts, src/styles/works.css, src/styles/project-page.css, tests/plain/projects-pages.test.tsx, docs/features/projects/README.md (status line)
COMMANDS: pnpm exec vitest run tests/plain; pnpm exec vitest run tests/panels; pnpm exec tsc -b --noEmit (filtered to plain); pnpm exec eslint --max-warnings 0 src/plain tests/plain
METRICS:
- typecheck: pass (no errors in src/plain or tests/plain; pre-existing errors in src/app/boot-app.tsx and src/engine/render/passes/dof-pass.ts)
- lint: pass
- unit: pass (tests/plain 5/5, tests/panels 3/3)
- verify: skipped
NOTES:
- Index: category chips with counts (All + published categories with projects), Showcase/Grid/Deck, plain `<a>` links with `?layout=&cat=`; defaults left out of URLs. Unknown values fall back to showcase/all.
- Pre-render has no query, so it outputs Showcase/All; PlainScreen passes `window.location.search` so query links work in the SPA. Without JS, GitHub Pages serves the same static HTML for every query, so filters only apply once JS runs.
- Project page: category eyebrow, title, hero (hero, else cover), summary/headline, tech tags, sections with block heading/body only; cards/stats/media/embed are skipped (items and media are not rendered). No Coming soon filler.
- Nav/Page moved out of plain-document into PlainPageFrame; about and versions output unchanged.
- Layout and group labels (Showcase/Grid/Deck, Category, Layout) are a local en/vi map in works-labels.ts because src/i18n is outside this bead's files. They should move to messages.ts.
ASK: Should a follow-up bead move works-labels.ts into src/i18n/messages.ts and make the filters work without JS (pre-render per-category pages or use CSS :target)?

## Known gaps

- Filters need JavaScript on GitHub Pages. Block media was not in this report; a later edit renders images, video, and stats.
