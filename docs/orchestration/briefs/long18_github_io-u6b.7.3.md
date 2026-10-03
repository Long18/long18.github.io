# Worker brief — long18_github_io-u6b.7.3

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
- Other workers run at the same time: this wave (framing: `src/engine/camera/**`, `src/engine/render/scene-director*`, `src/panels/stage-panel-slots.tsx`; project media: `src/plain/project/**`; docs drift: `docs/README.md`, docs/features/{stages,hud,i18n}) and a contact-form worker (`src/panels/contact/**`, `src/plain/contact*`). Touch only what you own. If `pnpm verify` fails only in files you do not own, wait 60 s, rerun once, then report naming them.
- Specs are in `/Users/long18/Desktop/Projects/Port` (read-only). Re-implement them clean and structured: one public thing per file, files under 200 lines, no hardcoded user-facing text, `src/engine/core/**` imports nothing outside core. Match the prototype's numbers exactly (timings, sizes, breakpoints).
## Bead

`long18_github_io-u6b.7.3` — Seed project media from the legacy assets in public/assets

## Goal

Owner decision: reuse the old portfolio's media for the project pages. Files already in the repo: `public/assets/images/game/*`, `public/assets/videos/*.mp4` (with `.jpg` posters for some), `public/assets/images/gif.gif`. Which file belongs to which project: the old data, read with git: `git show 8fa54ca^:src/data/projects.ts`, `git show 8fa54ca^:src/data/assetPaths.ts`, `git show 8fa54ca^:src/data/portfolio-data.json`.

1. `supabase/seed.sql`: for each seeded project that has legacy media, insert `project_media` rows using `url` = `/assets/...` (no Storage), the right `kind` (image, animation, video with playback `loop`), `width`/`height` read from the files (`sips -g pixelWidth -g pixelHeight` for images, `ffprobe` if installed for videos, else the poster's size), poster for every video and GIF (use the matching `.jpg` when present, else the project's still image), and a text alternative that says what happens, written from the old project descriptions. Put a cover and a hero per project when media exists; put the rest in one `media` or `gallery` block in a "Gameplay" section only where the project has no sections yet. Keep the existing seed rows; replace the starter hero rows that point at the non-existent `media/.../hero.webp` Storage paths.
2. Do not copy, rename or move any file. Do not add new media.
3. `docs/assets/manifest.md`: one row per reused file group, licence "Owner's own work (earlier portfolio)", use "project page media".
4. Run `pnpm db:reset`, `pnpm db:test`, then `pnpm content:snapshot` WITH the local stack env (`VITE_SUPABASE_URL`/`VITE_SUPABASE_ANON_KEY` from `supabase status`, see `docs/operations/local-supabase.md`) so the generated snapshot carries the media. Never run remote Supabase commands (link, login, db push).
5. Fixture (`src/content/snapshot/fixture-project-page.ts`): leave it as is unless a test needs one legacy row.

Tests: `pnpm db:test` passes; a snapshot test asserting one known project resolves a hero URL under `/assets/` with width, height and alt. `pnpm verify` passes.

## Owns

`supabase/seed.sql`, `docs/assets/manifest.md`, `src/content/snapshot/generated/*` (regenerated, gitignored), `tests/content/project-media-seed.test.ts` (new).

## Report path

`/private/tmp/claude-502/-Users-long18--claude-spares-spare-qpSfHG/788f6e35-9727-4ddd-9ca8-bb0340fe7109/scratchpad/long18_github_io-u6b.7.3.txt` — only there, not under docs/.

## Known gaps

- None recorded yet.
