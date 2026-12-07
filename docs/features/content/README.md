# Content

Status: Draft (schemas and the fixture snapshot are back; plain pages return at M6)

Zod schemas, Supabase tables, build-time locale snapshots, and content migration.

## 1. Scope

Settled during the milestone that builds this feature. Until then, follow `docs/foundation/architecture.md` and `docs/decisions.md`.

Row shapes match [content-model.md](https://github.com/Long18/Port/blob/main/docs/features/content/content-model.md) §1 in the Port design workspace.

## 2. Source folders

| Path | Holds |
|---|---|
| `src/content/stages.ts` | Scroll segment metadata for the engine (not the `stage_content` table) |
| `src/content/stage-copy.ts` | `stageCopy` and `stageRefs` over the locale snapshot |
| `src/content/schema/` | Zod schemas for Supabase content tables (M3) |

Profile contact (D46): `profile.phone` (text) and `profile.birthday` (date), both nullable, from the local migration `supabase/migrations/20261203100000_profile_contact.sql` with pgTAP `supabase/tests/profile_contact.test.sql`. `profileRowSchema` accepts rows without them, so a snapshot from a project where the migration is not applied still parses. The admin About → Profile form edits both; the plain About page shows them through `src/plain/plain-contact.tsx`, and the build writes them into the archived sites (`docs/features/version-archive/README.md` §3).

## 3. Project page tables

| Table | Columns (summary) | Notes |
|---|---|---|
| `project_section` | `id`, `project_id`, `slug`, `title` (i18n), `sort` | Anchor slug per section; readable when `project.published` |
| `project_block` | `id`, `section_id`, `kind`, `heading`, `body`, `items`, `width`, `arrangement`, `motion`, `sort` | Kinds: text, media, gallery, cards, stats, quote, embed |
| `project_media` | `id`, `project_id`, `slot` (cover, hero, block), `block_id`, `kind`, `path` or `url`, `poster_path`, `playback`, `alt`, `caption`, `width`, `height`, `speed`, `sort` | Files live in the `media` bucket; empty cover uses the token “Coming soon” poster at render time (D46) |

Upload limits (D50, enforced in the admin later): image 8 MB; GIF or animated WebP 10 MB (note above 3 MB); video 50 MB (note above 20 MB); poster 1 MB; résumé PDF 5 MB.

Local migration: `supabase/migrations/20261123120000_project_sections.sql`. Schemas: `src/content/schema/project-section.ts`, `project-block.ts`, `project-media.ts`. The build-time snapshot nests `sections`, `cover`, and `hero` on each published project in `build-snapshot.ts` / `group-project-page.ts`.

## Explore map (`explore_map`, `explore_map_pins`)

| Table | Columns (summary) | Notes |
|---|---|---|
| `explore_map` | Singleton `id` (`main`), `zones`, `roads`, `props` (JSON), optional `model_path`, `published`, `updated_at` | Zones: `{ id, label i18n, color, polygon [[u,v]…] }` in 0…1 space; `roads` are polylines; `props` are `{ kind: tree\|house\|rock\|water, u, v, scale }` |
| `explore_map_pins` | `project_id` (PK, FK → `project`), `u`, `v`, optional `zone_id` | One pin per project; public read when the map and project are published |

Local migration: `supabase/migrations/20261125100000_explore_map.sql` (D28 — local only until owner approves remote apply). pgTAP: `supabase/tests/explore_map_rls.test.sql`. Zod: `src/content/schema/explore-map.ts`. Defaults: `src/content/explore-map-defaults.ts`. Seed + `src/content/snapshot/fixture.ts` share the same geometry; pin `(u,v)` uses golden-angle layout (`src/content/explore-map-pin-layout.ts`). Snapshot fields: `exploreMap`, `explorePins` in `build-snapshot.ts`.

## Stage strings and `stage_content`

Approved stage UI copy lives in `site_text` with keys `stage.<stage-id>.<field>`, where `<stage-id>` matches `src/content/stages.ts` (`press-start`, `player`, `shipped`, `stack`, `timeline`, `explore`) and `<field>` is kebab-case from the Port stage docs (for example `stage.player.headline`). Values are i18n JSON `{ "en": "…", "vi": "…" }`.

`stage_content` rows bind a stage to ordered records in other tables:

| Stage id | Slot | `ref_table` | Purpose |
|---|---|---|---|
| `shipped` | `featured` | `project` | Three D40 featured projects, in order |
| `stack` | `coins` | `skill` | Featured skills on the coin ring (W41; sixteen in the Port seed list) |
| `timeline` | `entries` | `experience` | Work history lines, newest first |
| `explore` | — | — | No `stage_content` rows; pins and map data drive the Explore stage |

`src/content/snapshot/fixture.ts` mirrors the same keys and minimal `stage_content` for builds and tests without Supabase.

## Known gaps

- **M3 close (owner):** push `main` so `pages.yml` is on GitHub, then admin **Publish site** → verify snapshot on Pages. Runbook: [m3-owner-runbook.md](../../operations/m3-owner-runbook.md), beads `63z.3` + epic `63z`.
- Remote personal project `puoxwtvjchihwjgnstpg`: schema + portfolio seed loaded (2026-11-23); `pnpm db:check-remote-seed` / `pnpm content:snapshot` need `VITE_SUPABASE_*` (see [remaining-beads.md](../../operations/remaining-beads.md)).
- `supabase/seed.sql` is English-first; Vietnamese exists only where `project-catalog.md` already had it. Profile, experience, education, category labels, stage titles, and most project roles/outcomes still need VI in the admin.
- Skills pruned from legacy `skills.ts`: 32 rows; seven featured (C#, Modern C/C++, Unity, Unreal, OOP, SOLID, TDD).
- Published projects on remote: **32** (fixture may still list 26 for offline builds). Project page sections/blocks are edited in admin; many projects still have no `project_section` rows until filled in.
- Download fallbacks use parsed integers (200000 / 50000) with `as_of` 2025-01 for Heroic Defense and Ice Breaking Battle; heroic Android source is `com.hd.heroic.defense`. Mugen Horror dates are 2023-06 through 2023-11 (migration §3).
- How store figures like `250K+` sum and round is not specified in schema.
- `tests/content/snapshot-order.test.ts` reads the gitignored `src/content/snapshot/generated/*.json` and treats any such file as production. A snapshot written from the local stack (`.env.local`, rows from `supabase/seed.sql` with placeholder `2026-01` dates and the seed order) fails both cases. The hosted rows sort newest first, but on 2026-12-07 `connect-music-tools` (sort 1) and `lijiang-trip` (sort 8) are unpublished there while the reviewed sequence expects them published; the owner decides which is current.
- Profile `links` rows use `label` and `url` per the admin form; exact keys are not frozen in migrations yet.
- `20261203100000_profile_contact.sql` is not applied to the remote project (D28). Until it is, the admin cannot save a phone or birthday there, and the snapshot and archives keep the archived values.