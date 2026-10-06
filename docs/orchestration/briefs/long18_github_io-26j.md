# Worker brief — long18_github_io-26j

Status: Draft

## Goal

Each published project page reads as several parts, like Port `prototypes/plain/projects/heroic-defense.html` (What I built, Weapons, Maps, Walkthrough, Launch). Today most projects have one section holding one long gallery. Restructure the **production** rows through the `user-supabase personal` MCP (`execute_sql`). The owner approved writing to production for this task only.

## Tables

`project_section (id, project_id, slug, title jsonb, sort)`, `project_block (id, section_id, kind, heading, body, items, width, arrangement, motion, sort)`, `project_media (id, project_id, slot, block_id, …, sort)`. Read an existing `title` row first and copy its JSON shape (English and Vietnamese).

## Steps

1. Back up first. Select every `project_section`, `project_block` and `project_media` row of published projects and write them to `evidence/section-split-backup.json`. Stop if this fails.
2. Record per project: section count, block count, media count with `slot = 'block'`.
3. Leave a project alone when it has 4 or fewer block images and no text or stats block beside its gallery.
4. Otherwise give it 2 to 4 sections, in this order, using only what it already has:
   - **Gameplay** / **Lối chơi**: its text block, its single `media` block (clip or hero shot), then a gallery of the first 3 to 7 images.
   - **Screens** / **Màn hình**: a gallery of the next images (up to 10). With more than 17 images, a second part **More screens** / **Thêm màn hình** takes the rest.
   - **Results** / **Kết quả**: the `stats` block, when there is one.
   Keep the existing section (its id, slug and title) as the first part; create the others with ids `<existing section id>-2`, `-3`, `-4` and slugs `screens`, `more-screens`, `results`. Unique per project.
5. Move images by updating `project_media.block_id` and `sort` to new gallery blocks (`kind = 'gallery'`, `arrangement = null`, `motion` copied from the old gallery). Move a text or stats block by updating its `section_id` and `sort`. **Never delete or insert `project_media` rows.** Delete only a gallery block left with no images.
6. Run each project in one transaction (`begin; … commit;`). After each, check its block-media count equals step 2; if not, roll back that project and report it.
7. Do not touch `project` rows, `published`, RLS, migrations, storage, or the projects `melody-match` and `juicy-blast` (deleted on purpose).

## Files you own

`evidence/section-split-backup.json` and the report below only. No source changes. Do not commit. Do not run `pnpm content:snapshot`.

## Report

`docs/orchestration/reports/long18_github_io-26j.md`: one row per project — slug, sections before → after (slugs), block images before = after, skipped or rolled back and why. Then the standard METRICS block with `verify: skipped`.

## Known gaps

- Section titles come from a fixed vocabulary; the owner may rename them in the admin afterwards.
