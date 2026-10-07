# Worker brief — long18_github_io-kd8.18

Status: Draft

## Contract

- Do only this bead. Do not commit, push, or run `bd close`.
- You may edit `src/admin/**` only.
- Do not edit `src/engine/**`, `src/plain/**`, `src/content/**`, or Supabase SQL.
- Read `/Users/long18/Desktop/Projects/Port/prototypes/admin/` (`sign-in.html`, `index.html`, `projects.html`, `project-editor.html`, `story.html`, `about.html`, `admin.css`). Make the running `/admin` screens follow that layout and the ink/paper type. Keep the existing data behavior, including the local sign-in button.
- Icons are named imports from `runeicons-react`. Every file stays at or under 200 lines.

## Goal

The admin UI still does not match Port. Bring the shell, sign-in, overview, projects, editor, story, and about screens in line with those prototypes.

## Check

`pnpm exec eslint --max-warnings 0 src/admin` and `pnpm exec tsc --noEmit`. Do not run `pnpm verify`.

## Known gaps

- Do not change row-level security, auth settings, or migrations.
