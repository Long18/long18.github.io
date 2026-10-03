# Worker brief — long18_github_io-u6b.7.4

Status: Draft

## Worker contract

- Do only the bead task named. Do not expand scope.
- Do not rethink architecture; follow `docs/foundation/architecture.md` and `CLAUDE.md`.
- Do not use thinking/reasoning mode. Execute → test → report.
- Report in exact STATUS/METRICS shape from `docs/orchestration/orchestrator-brief.md`.
- If blocked, stop and return ASK. Do not invent policy.
- Time limits: no single command runs longer than 10 minutes, and a whole task longer than 30 minutes. Do not download browsers, SDKs or other large binaries; use what is installed. If a command hits its limit, kill it, report `STATUS: fail` with the command and its last output, and ASK.
- Do not commit or push. Do not add packages (no drag-and-drop library: use up/down move buttons plus keyboard, or the reorder pattern already in `src/admin/projects/projects-reorder-view.tsx`).
- Claim with `bd update <id> --claim`; close with `bd close <id>` only when acceptance passes.
- Other workers run in parallel on `src/engine/**`, `src/hud/**`, `src/session/**`, `src/main.tsx`, `scripts/**`, `package.json`. Touch ONLY the files listed under "Owns". If `pnpm verify` fails only in files you do not own, wait 60 s, rerun once, then report naming them and judge your slice by `pnpm exec vitest run <your tests>`, `pnpm exec eslint <your files> --max-warnings 0` and `node scripts/check-file-length.mjs`.
- Run `pnpm verify` with a watchdog: `perl -e 'alarm 600; exec @ARGV' pnpm verify`. Lint fails on any warning.
- One public thing per file, files under 200 lines, admin text in the existing `*-text.ts` files, stock shadcn from `src/components/ui/**` (do not edit them). Admin code must not leak into the public bundle. Do not change Supabase migrations, RLS or policies.

## Bead

`long18_github_io-u6b.7.4` — Admin project editor: sections and the text, cards, stats and quote block forms

## Goal

Spec: `/Users/long18/Desktop/Projects/Port/docs/features/admin/project-editor.md` §2 and §3 (rows `text`, `cards`, `stats`, `quote` only), prototype `/Users/long18/Desktop/Projects/Port/prototypes/admin/project-editor.html`. Row shapes: `src/content/schema/project-section.ts`, `project-block.ts`. The Page tab of the project form (`src/admin/projects/project-form-page-panel.tsx`) already loads sections/blocks/media and shows the hero media field.

1. Tests first for the pure parts: `src/admin/sections/section-anchor.ts` (anchor from the English title, editable), `src/admin/sections/block-limits.ts` (cards 2–6 rows, stats 1–3 rows, quote one sentence, text Markdown without raw HTML), reorder helpers (move up/down, move a block to another section).
2. Page tab: list sections; add, name (en + vi), reorder, remove a section; inside a section add a block from a menu of kinds, reorder, move to another section, remove. The menu lists `media`, `gallery` and `embed` disabled with a "coming next" label from the text file.
3. One small form per kind for `text`, `cards`, `stats`, `quote` as in §3.
4. Save writes sections and blocks through the existing Refine data provider in one save with the project; the publish checks (`src/admin/projects/publish-checks.ts`) keep working (empty section blocks publishing).

## Acceptance

Unit tests for anchors, limits, reordering and each form's validation; `pnpm verify` passes; `docs/features/admin/README.md` and `docs/features/projects/README.md` updated, media/gallery/embed block forms listed under Known gaps.

## Owns

`src/admin/sections/**`, `src/admin/projects/project-form-page-panel.tsx`, `src/admin/projects/project-form.tsx` (save wiring only), `src/admin/projects/projects-text.ts`, `tests/admin/sections/**`, `tests/admin/projects/**`, `docs/features/admin/README.md`, `docs/features/projects/README.md`.

## Report path

`/private/tmp/cursor-orch/long18_github_io-u6b.7.4.txt` — only there, not under docs/.

## Known gaps

- None recorded yet.
