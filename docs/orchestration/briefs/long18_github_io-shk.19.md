# Worker brief — long18_github_io-shk.19

Status: Draft

Read [admin-port-contract.md](admin-port-contract.md) first.

## Goal

Small differences from Port left after waves 2 and 3. Each item names the Port file to match.

## Items

1. Sort mark: `src/admin/kit/resource-table-sort-button.tsx` draws large arrows; Port (`projects.html`, `admin.css` "Tables") shows a small `↕` at the header's text size.
2. Overview `adm-subhead` h2 ("Content", "Visitors") is light; Port `index.html` is bold (`admin.css` "Overview").
3. `scripts/lib/seed-visitors-rows.mjs`: players get no `project_opened` / `project_try` awards, so Players Read and Tried show 0. Give each player the counts in Port `game-design.html?tab=players` (keep `xp_total` equal to the sum). Re-run `pnpm db:seed-visitors`.
4. Skills show letters: local `skill` rows have empty `icon`. Fill Simple Icons names for the skills Port's `about.html?tab=skills` shows (unity, unrealengine, csharp, …) through the admin's Skills form or a one-off local SQL; do not edit migrations or `supabase/seed.sql`. Report what you set.
5. About Profile: the avatar image renders below the dropzone; Port shows the chosen image inside the media field (`admin.css` "The media field").
6. Insights Journeys detail title reads "Journey"; Port uses the visitor's name (or "Anonymous visitor").
7. Project editor Hero: Port shows a compact media row (thumb, "video · 1280 × 720 · 0.4 MB · poster from frame 1", Playback segmented, Text alternative pair) inside a "Hero" card with "16:9, under the title"; v4 shows a large dropzone and the raw path. Show the compact row when media exists; the dropzone only when empty.
8. Project editor Save is enabled before any edit; Port disables it until the form is dirty.

## Files you own

`src/admin/kit/resource-table-sort-button.tsx`, `src/admin/admin-overview.css`, `scripts/lib/seed-visitors-rows.mjs`, `src/admin/about/profile-*.tsx`, `src/admin/media/media-field*.tsx`, `src/admin/insights/journeys/**`, `src/admin/projects/editor/project-editor-header*.tsx` (or the file that renders Save), the Hero card files under `src/admin/projects/` and `src/admin/admin-editor.css` (Hero rules only). Do not touch `src/admin/projects/editor/preview/` (shk.12 runs at the same time).

## Check

Screens: `projects overview game-players about-skills about-profile insights-journeys project-editor`.

## Known gaps

- None yet.
