# Media Library

Status: Draft (database, usage view and backfill built and tested on the local stack; nothing applied to hosted; the admin page is not built)

An admin page over the Storage bucket `media`: folders, upload, rename, move, copy, trash, usage, health, versions, share links and search, for one owner. Decisions D73 to D75 in `docs/decisions.md`. The approved plan and phase order are in §5.

## 1. What is stored where

| Thing | Where |
|---|---|
| Files | Bucket `media` (public). Existing objects keep their key, for example `portfolio/v4/<slug>/cover.png`. New uploads will go to `portfolio/assets/<asset id>/<version>.<ext>` |
| Folders | Rows in `media_folders`, not storage prefixes. Rename and move change rows only |
| One row per object | `media_assets` (`storage_path` unique), with `media_asset_versions` (version 1 is the original key) |
| References from content | Full public URLs in `project_media.path` and `poster_path`, `profile.avatar_path` and `resume_path`, `skill.icon_path`; a bare key in `explore_map.model_path` |
| References from the repository | `media_static_refs`: key prefixes loaded by files in `public/` (the game pages load `portfolio/games/<name>/Build` and `StreamingAssets`) |
| Where an asset is used | View `media_usage` over view `media_ref`. Each reference is reduced to its object key by `public.media_key` and matched on `storage_path`, or by prefix for repository files (D74) |
| Audit | `media_audit_log` (written by the media functions, read by the owner) |
| Settings | `media_settings`: trash retention 30 days, 10 versions |

Migration: `supabase/migrations/20261209100000_media_library.sql`. Tests: `supabase/tests/media_library_rls.test.sql`.

## 2. Access

- Every media table is owner-only through RLS (`private.is_owner()`); anon has no grant. `service_role` (backfill, purge) has full rights.
- `public.media_trashed_keys()` is the only thing anon can call: the keys of trashed assets, for the snapshot build to leave their media out (D75).
- The bucket is public. A share link's password or "no download" protects only the share page; anyone holding the raw object URL can still open the file.

## 3. Backfill

`scripts/media-backfill.mjs` (planning in `scripts/lib/media-backfill-plan.mjs`, tests in `tests/scripts/media-backfill-plan.test.ts`):

- Dry run by default; `--apply` writes; `--checksums` downloads every object once for SHA-256; `--report <file>` writes the report instead of printing it. Needs `SUPABASE_SERVICE_ROLE_KEY`; `SUPABASE_URL` defaults to the hosted project.
- Lists the bucket, makes one folder per key prefix and one asset per object not yet an asset (idempotent), rewrites `media_static_refs` from `public/`, and prints Unused, Broken and Duplicates.
- Never moves, renames or deletes an object. A name with a character a folder or file name cannot hold becomes `_` in the shown name only; the key is kept.

Baseline measured on hosted on 2026-12-09, before the backfill: 456 objects (675 MB of the Free plan's 1 GB); 202 distinct referenced keys, none broken; 191 of 393 `portfolio/v4/` objects (104 MB) and all of `portfolio/apk/`, `portfolio/zip/` and `portfolio/legacy/` (256 MB) referenced by nothing; `portfolio/games/` used only by `public/Games/*`.

## 4. Rules

- Do not move or rename an object to reorganise the library: the public URL is the key that content and prod use, so a moved object breaks every page that shows it. Move the row instead.
- Do not match usage on the stored URL text: the same object is reached from different hosts (local and hosted). Match on the key from `public.media_key`.
- Do not count a repository file's reference as an exact key: the game pages load folders, so every object under the prefix is in use.

## 5. Plan (approved 2026-12-09)

| Phase | Scope | State |
|---|---|---|
| 0 | "0 rows" and one-image gallery fix in the project editor | Built (`docs/features/projects/README.md`) |
| 2 | Tables, usage view, RLS, backfill | Built locally |
| 3 | Owner RPCs, client data layer, `media-purge` Edge Function, pg_cron | Not started |
| 4 | Explorer page: rail, breadcrumb, table and grid, rename, preview | Not started |
| 5 | Upload queue with TUS resume, thumbnails, checksum reuse | Not started |
| 6 | Drag to move, cut, copy and paste, undo, trash dialog and page, snapshot placeholder | Not started |
| 7 | `AssetPicker` in the project and About forms, project Media panel, Used in | Not started |
| 8 | Storage health: Unused, Broken, Duplicates, Merge, quota | Not started |
| 9 | Versions, share links and `/s/:token` | Not started |
| 10 | Search, command menu, stars, tags, shortcuts, bulk bar, zip, activity, notices | Not started |
| 11 | QA against the acceptance list | Not started |

Owner approvals still needed: an owner SELECT policy on `storage.objects` (copy and upsert need it), `pg_cron` and `pg_net` on hosted, each migration on hosted, the packages `tus-js-client` and `fflate`, and running the backfill with `--apply` on hosted.

## Known gaps

- The migration is applied to the local stack by hand (`psql`), because `supabase migration up` stops at `20261207000000_insights_enhanced.sql` on this machine; it is not applied to hosted.
- Local `service_role` has no SELECT on the content tables (hosted has), so a local backfill needs a local grant first.
- The backfill leaves `width` and `height` empty; images get them when the explorer or an upload reads them.
- Nothing in the admin reads these tables yet.
