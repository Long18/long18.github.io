# Content

Status: In progress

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

## 3. Project page tables

| Table | Columns (summary) | Notes |
|---|---|---|
| `project_section` | `id`, `project_id`, `slug`, `title` (i18n), `sort` | Anchor slug per section; readable when `project.published` |
| `project_block` | `id`, `section_id`, `kind`, `heading`, `body`, `items`, `width`, `arrangement`, `motion`, `sort` | Kinds: text, media, gallery, cards, stats, quote, embed |
| `project_media` | `id`, `project_id`, `slot` (cover, hero, block), `block_id`, `kind`, `path` or `url`, `poster_path`, `playback`, `alt`, `caption`, `width`, `height`, `speed`, `sort` | Files live in the `media` bucket; empty cover uses the token “Coming soon” poster at render time (D46) |

Upload limits (D50, enforced in the admin later): image 8 MB; GIF or animated WebP 10 MB (note above 3 MB); video 50 MB (note above 20 MB); poster 1 MB; résumé PDF 5 MB.

Local migration: `supabase/migrations/20261123120000_project_sections.sql`. Schemas: `src/content/schema/project-section.ts`, `project-block.ts`, `project-media.ts`. The build-time snapshot nests `sections`, `cover`, and `hero` on each published project in `build-snapshot.ts` / `group-project-page.ts`.

## Stage strings and `stage_content`

Approved stage UI copy lives in `site_text` with keys `stage.<stage-id>.<field>`, where `<stage-id>` matches `src/content/stages.ts` (`press-start`, `player`, `shipped`, `stack`, `timeline`, `explore`) and `<field>` is kebab-case from the Port stage docs (for example `stage.player.headline`). Values are i18n JSON `{ "en": "…", "vi": "…" }`.

`stage_content` rows bind a stage to ordered records in other tables:

| Stage id | Slot | `ref_table` | Purpose |
|---|---|---|---|
| `shipped` | `featured` | `project` | Three D40 featured projects, in order |
| `stack` | `coins` | `skill` | Featured skills on the coin ring (W41; sixteen in the Port seed list) |
| `timeline` | `entries` | `experience` | Work history lines, newest first |
| `explore` | — | — | No rows; the stage lists all published projects |

`src/content/snapshot/fixture.ts` mirrors the same keys and minimal `stage_content` for builds and tests without Supabase.

## Known gaps

- Migration `20261123120000_project_sections.sql` is **not applied remotely**; owner approval required (D28).
- Migration `20261122144443_content.sql` is local only; not applied to the remote Supabase project until owner review in bead `long18_github_io-63z.2`.
- `supabase/seed.sql` is English-first; Vietnamese exists only where `project-catalog.md` already had it (studio, early, web, and Amanotes summaries). Profile, experience, education, category labels for Game/Tool, Stage-2 titles (Heroic Defense, Ice Breaking Battle, Melody Connect), and most project roles/outcomes still need VI in the admin.
- Skills pruned from legacy `skills.ts`: dropped HTML5, PHP, Lua, Trello, Microsoft Office, dotPeek (32 rows remain; seven featured: C#, Modern C/C++, Unity, Unreal, OOP, SOLID, TDD).
- Projects seeded: 16 from `portfolio-data.json`, plus Melody Connect, seven Amanotes games, AmaKara, and FairPay (26 published). No `Tool` category projects yet; v1-only entries not included (owner decision per migration §1). Heroic Defense and Ice Breaking Battle now have starter sections/blocks; other projects still have no `project_section` rows.
- Download fallbacks use parsed integers (200000 / 50000) with `as_of` 2025-01 for Heroic Defense and Ice Breaking Battle; heroic Android source is `com.hd.heroic.defense`. Mugen Horror dates are 2023-06 through 2023-11 (migration §3).
- How store figures like `250K+` sum and round is not specified in schema.
- Profile `links` rows use `label` and `url` per the admin form; exact keys are not frozen in migrations yet.