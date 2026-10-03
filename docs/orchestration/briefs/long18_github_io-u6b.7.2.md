# Worker brief — long18_github_io-u6b.7.2

Status: Draft

## Worker contract

- Do only the bead task named. Do not expand scope.
- Do not rethink architecture; follow `docs/foundation/architecture.md` and `CLAUDE.md`.
- Do not use thinking/reasoning mode. Execute → test → report.
- Report in exact STATUS/METRICS shape from `docs/orchestration/orchestrator-brief.md`.
- If blocked, stop and return ASK. Do not invent policy.
- Time limits: no single command runs longer than 10 minutes, and a whole task longer than 30 minutes. Do not download browsers, SDKs or other large binaries (`playwright install` included); use what is installed. If a command hits its limit, kill it, report `STATUS: fail` with the command and its last output, and ASK.
- Do not commit or push. Do not add packages unless the brief says so.
- Claim with `bd update <id> --claim`; close with `bd close <id>` only when acceptance passes.
- Other workers run in parallel: touch ONLY the files listed under "Owns".
- Run `pnpm verify` with a watchdog: `perl -e 'alarm 600; exec @ARGV' pnpm verify`. Lint fails on any warning.
- Other workers run at the same time: this wave (framing: `src/engine/camera/**`, `src/engine/render/scene-director*`, `src/panels/stage-panel-slots.tsx`; project media: `src/plain/project/**`; docs drift: `docs/README.md`, docs/features/{stages,hud,i18n}) and another orchestrator's wave (`src/analytics/**`, `src/panels/consent/**`, `src/hud/**`, `src/plain/plain-layout.tsx`, `src/main.tsx`, `src/app.tsx`, `src/i18n/*.json` consent keys, `supabase/**`, `scripts/generate-event-allowlist.mjs`). Touch only what you own. If `pnpm verify` fails only in files you do not own, wait 60 s, rerun once, then report naming them.
- Specs are in `/Users/long18/Desktop/Projects/Port` (read-only). Re-implement them clean and structured: one public thing per file, files under 200 lines, no hardcoded user-facing text, `src/engine/core/**` imports nothing outside core. Match the prototype's numbers exactly (timings, sizes, breakpoints).

## Bead

`long18_github_io-u6b.7.2` — Project page media: figures, galleries, loops and posters, drift, viewer, page styles

## Goal

Spec: `/Users/long18/Desktop/Projects/Port/docs/features/projects/project-page.md` §4–§6 (all 23 rules), `galleries.md` (arrangements by item count, movement, arrival, numbering), Port D47 (viewer). Prototype: `/Users/long18/Desktop/Projects/Port/prototypes/plain/plain.js` and `plain.css`, page `prototypes/plain/projects/heroic-defense.html` (uses every block and media kind). Data: media rows already on the snapshot project (`src/content/snapshot/snapshot-types.ts`, `group-project-page.ts`); read, do not change.

1. Replace `src/plain/project/blocks/project-figure-placeholder.tsx` usage: one component per media kind (image, animation with poster, video loop, video controls, embed as poster until pressed) rendering static HTML that is complete with scripts off: width/height reserved, poster first, `loading=lazy`, text alternative, caption and figure number beside it. Hero takes any kind.
2. Galleries: collage, row, columns, carousel (visible prev/next, "n / total", caption of the current slide), offered by item count as galleries.md §2 says.
3. Behaviour as one vanilla TypeScript enhancer under `src/plain/project/enhance/` (no React on the client, no new package): loops and animations play only near/in view and pause out of view, Pause/Play button, reduced motion and data-saver wait for Play; carousel advances every 5 s only in view and not hovered/focused; drift changes only `transform`, measured on load and resize, 40% on narrow screens; the arrival; the full-screen viewer (prev/next through the page's media, counter with kind, caption, arrow keys, Escape, focus returns). Export one `enhanceProjectPage(root)` and a matching `teardown`. Do NOT wire it into `src/main.tsx` (another worker owns it); the orchestrator wires it afterwards. Report the exact one-line call needed.
4. Styles: port the parts of `plain.css` this page uses (topbar, frame--hero, figures, gallery arrangements, carousel, viewer, bleed) into `src/styles/project-page.css` and split into more files under `src/styles/project-page/` if one would pass 200 lines. Tokens only from `src/styles/tokens.css`.
5. New interface strings as `plain.project.*` keys in `src/i18n/en.json` and `vi.json`. Another worker edits those files for `consent.*` keys at the same time: re-read the file immediately before each edit, keep the edit small, never rewrite the whole file.
6. Update the project page section and Known gaps in `docs/features/projects/README.md`.

Tests: renderToString per media kind and per gallery arrangement (both locales), numbering through the page, no-script completeness (no element hidden by default); enhancer tests in the existing test environment for pause out of view, reduced motion, carousel stop on focus, viewer keys and focus return. `pnpm verify` passes; `perl -e 'alarm 420; exec @ARGV' pnpm test:a11y` passes. Do not copy Port's placeholder media files into the repo.

## Owns

`src/plain/project/**`, `src/plain/project-page.tsx`, `src/styles/project-page.css`, `src/styles/project-page/**` (new), `plain.project.*` keys in `src/i18n/en.json` and `vi.json`, `tests/plain/project-*.test.tsx` and new `tests/plain/project/**`, `docs/features/projects/README.md`.

## Report path

`/private/tmp/claude-502/-Users-long18--claude-spares-spare-qpSfHG/788f6e35-9727-4ddd-9ca8-bb0340fe7109/scratchpad/long18_github_io-u6b.7.2.txt` — only there, not under docs/.

## Known gaps

- None recorded yet.
