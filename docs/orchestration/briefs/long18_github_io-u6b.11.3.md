# Worker brief — long18_github_io-u6b.11.3

Status: Draft

## Worker contract

- Do only the bead task named. Do not expand scope.
- Do not rethink architecture; follow `docs/foundation/architecture.md` and `CLAUDE.md`.
- Do not use thinking/reasoning mode. Execute → test → report.
- Report in exact STATUS/METRICS shape from `docs/orchestration/orchestrator-brief.md`.
- If blocked, stop and return ASK. Do not invent policy.
- Time limits: no single command runs longer than 10 minutes, and a whole task longer than 30 minutes. Do not download browsers, SDKs or other large binaries; use what is installed. If a command hits its limit, kill it, report `STATUS: fail` with the command and its last output, and ASK.
- Do not commit or push. Do not add packages.
- Claim with `bd update <id> --claim`; close with `bd close <id>` only when acceptance passes.
- Other workers run in parallel on `src/engine/**`. Touch ONLY the files listed under "Owns". If `pnpm verify` fails only in files you do not own, wait 60 s, rerun once, then report naming them and judge your slice by `pnpm exec vitest run <your tests>`, `pnpm exec eslint <your files> --max-warnings 0` and `node scripts/check-file-length.mjs`.
- Run `pnpm verify` with a watchdog: `perl -e 'alarm 600; exec @ARGV' pnpm verify`. Lint fails on any warning.
- One public thing per file, files under 200 lines, admin text in the existing `*-text.ts` files. Use stock shadcn components from `src/components/ui/**`; do not edit them. Admin code must not leak into the public bundle (`check-admin-split` in verify).
- Do not change Supabase migrations, RLS or storage policies. The `media` bucket and its owner-write policies already exist in `supabase/migrations/20261122144443_content.sql`.

## Bead

`long18_github_io-u6b.11.3` — Admin media field: drop area, kind from file type, size limits, poster, alt text, upload to the media bucket

## Goal

Spec: `/Users/long18/Desktop/Projects/Port/docs/features/admin/project-editor.md` §5 (limits table, D50) and the prototype `/Users/long18/Desktop/Projects/Port/prototypes/admin/project-editor.html`. Row shape: `src/content/schema/project-media.ts`.

1. Tests first for the pure parts: `src/admin/media/media-kind.ts` (kind from MIME: image, animation for GIF / animated WebP, video; a pasted link → embed), `src/admin/media/media-limits.ts` (upload limit and warning per kind from the D50 table), `src/admin/media/media-path.ts` (`<project id>/<slot>/<random id>.<ext>`, poster beside it; profile under `profile/`).
2. `src/admin/media/media-field.tsx`: one drop area (also a file button, keyboard reachable) or a pasted hosted-video link; reads width/height in the browser before upload; a video asks loop or controls and requires a poster (chosen frame via canvas, or uploaded); a GIF's poster is its first frame; English alt required, Vietnamese marked when missing; optional caption; shows the limit error or warning.
3. `src/admin/media/upload-media.ts`: uploads through the existing admin Supabase client (`src/admin/supabase-client.ts`) to the `media` bucket; replacing or removing deletes the old object when the record is saved.
4. Embed hosts: reuse the allowlist already used by the plain project page (`src/plain/project/blocks/project-figure-embed.tsx` or `src/plain/project/enhance/embed.ts`) by importing a shared constant if one exists; if none exists, stop and ASK.
5. Wire the field into the project form for the `cover` and `hero` slots only. Block and gallery media come with the section editor later; note it in Known gaps.

## Acceptance

Unit tests for kind, limits, paths and the field's validation states; `pnpm verify` passes; `docs/features/admin/README.md` describes the field and lists what is not wired yet under Known gaps.

## Owns

`src/admin/media/**`, `src/admin/projects/project-form*.tsx`, `src/admin/projects/projects-text.ts`, `tests/admin/media/**`, `tests/admin/projects/**`, `docs/features/admin/README.md`.

## Report path

`/private/tmp/cursor-orch/long18_github_io-u6b.11.3.txt` — only there, not under docs/.

## Known gaps

- None recorded yet.
