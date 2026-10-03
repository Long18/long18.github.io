# Worker brief — long18_github_io-u6b.7.5

Status: Draft

## Worker contract

- Do only the bead task named. Do not expand scope.
- Do not rethink architecture; follow `docs/foundation/architecture.md` and `CLAUDE.md`.
- Do not use thinking/reasoning mode. Execute → test → report.
- Report in exact STATUS/METRICS shape from `docs/orchestration/orchestrator-brief.md`.
- If blocked, stop and return ASK. Do not invent policy.
- Time limits: no single command runs longer than 10 minutes, and a whole task longer than 30 minutes. Do not download browsers, SDKs or other large binaries; use what is installed. If a command hits its limit, kill it, report `STATUS: fail` with the command and its last output, and ASK.
- Do not commit or push. Do not add packages (no drag-and-drop library; use the ↑↓ reorder already used by `src/admin/sections/**`).
- Claim with `bd update <id> --claim`; close with `bd close <id>` only when acceptance passes.
- Another session's workers edit `src/engine/**` and `src/hud/**` now. Touch ONLY the files listed under "Owns". If `pnpm verify` fails only in files you do not own, wait 60 s, rerun once, then report naming them and judge your slice by `pnpm exec vitest run <your tests>`, `pnpm exec eslint <your files> --max-warnings 0` and `node scripts/check-file-length.mjs`.
- Run `pnpm verify` with a watchdog: `perl -e 'alarm 600; exec @ARGV' pnpm verify`. Lint fails on any warning.
- One public thing per file, files under 200 lines, admin text in the existing `*-text.ts` files, stock shadcn from `src/components/ui/**` (do not edit them). Admin code must not leak into the public bundle. Do not change Supabase migrations, RLS or policies.

## Bead

`long18_github_io-u6b.7.5` — Admin project editor: media, gallery and embed block forms with the media field

## Goal

Spec: `/Users/long18/Desktop/Projects/Port/docs/features/admin/project-editor.md` §3 (rows `media`, `gallery`, `embed`) and §4, and `/Users/long18/Desktop/Projects/Port/docs/features/projects/galleries.md` §2–§3 for arrangements and speeds. The section editor (`src/admin/sections/**`) lists these kinds as disabled "coming next"; the media field is `src/admin/media/media-field.tsx` (cover/hero already use it; save via `src/admin/media/save-project-media.ts`).

1. Tests first for the pure parts: which arrangements fit an item count and the preselected one; switching arrangement when items are added/removed (with the message); single item → offer to turn into a `media` block; speed per item `auto` unless one of the five named speeds.
2. `media` block form: one media field, width full/narrow, motion drift/none. `gallery`: several media fields in order (↑↓), arrangement, motion switch, per-item speed. `embed`: one media field limited to hosted-video links, using the allowlist in `src/admin/media/embed-hosts.ts` (YouTube and Vimeo are provisional; do not add hosts).
3. Enable these kinds in the block menu; saving writes `project_media` rows with `slot: 'block'` and the block id, through the existing save path; publish checks (`publish-checks.ts`) cover their alt text and posters.

## Acceptance

Unit tests for the gallery rules and each form's validation; `pnpm verify` passes; `docs/features/admin/README.md` updated and the "coming next" Known gap removed; embed host list noted as provisional.

## Owns

`src/admin/sections/**`, `src/admin/media/**`, `src/admin/projects/projects-text.ts`, `tests/admin/**`, `docs/features/admin/README.md`.

## Report path

`/private/tmp/cursor-orch/long18_github_io-u6b.7.5.txt` — only there, not under docs/.

## Known gaps

- None recorded yet.
