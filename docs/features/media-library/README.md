# Media Library

Status: Draft (local stack checked; hosted 2026-12-10: media SQL + review fixes, backfill 456 assets / 64 folders, Edge Function `media` (`/purge`, `/share`; D83), Vault purge secrets, migration history repaired for `20261209*`–`20261210*`)

An admin page over the Storage bucket `media`: folders, upload, rename, move, copy, trash, usage, health, versions, share links and search, for one owner. Decisions D73 to D75 in `docs/decisions.md`. The approved plan and phase order are in §8.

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

Migrations: `supabase/migrations/20261209100000_media_library.sql` (tables, views), `20261209110000_media_library_organise.sql` (create, rename, move, trash, restore), `20261209110100_media_library_transfer.sql` (upload, replace, copy, log, settings, purge lists), `20261209110200_media_library_schedule.sql` (owner storage read, pg_cron job). Tests: `supabase/tests/media_library_rls.test.sql`, `media_library_rpc.test.sql`, `media_library_purge.test.sql`.

## 2. Access

- Every media table is owner-only through RLS (`private.is_owner()`); anon has no grant. `service_role` (backfill, purge) has full rights.
- `public.media_trashed_keys()` is the only thing anon can call: the keys of trashed assets, for the snapshot build to leave their media out (D75).
- The bucket is public. A share link's password or "no download" protects only the share page; anyone holding the raw object URL can still open the file.

## 3. Writes

Every write is an owner-only function that logs to `media_audit_log` in the same transaction; the browser calls them through `src/admin/media-library/data/media-rpc.ts` and reads rows straight from the tables under RLS. A function raises a token the admin turns into a message (`toMediaError` in `media-error.ts`): `name_conflict` (ask Replace, Keep both or Skip, then call again with the choice), `name_taken`, `bad_name`, `move_into_self`, `type_not_allowed`, `too_large`, `object_missing`.

| Action | Function | Note |
|---|---|---|
| New folder | `media_folder_create` | A taken name gets ` (n)` |
| Rename | `media_rename` | Names hold none of `/ \ : * ? " < > \|` |
| Move | `media_move` | Rows only; refuses a folder into its own subtree; returns the old parents for Undo |
| Trash | `media_trash` | A folder takes everything under it, all with the same `trash_root` |
| Restore | `media_restore` | Back to the old folder, or the top when it is gone; a taken name gets ` (n)` |
| Delete forever, Empty trash | `media_delete_forever`, then `runPurge` | Sets `purge_after` to now; the purge function removes the objects |
| Upload | `media_upload_begin`, Storage upload, `media_upload_finalize` | Types and sizes as the admin already accepts: PNG, JPEG, WebP 8 MB; GIF 10 MB; MP4, WebM 50 MB; PDF 5 MB; GLB 50 MB. Finalize checks the object exists |
| Cancel an upload | `media_upload_cancel` (`20261209120000_media_library_upload_cancel.sql`) | Deletes the pending row only, so the name is free again; a ready file is never touched |
| Replace | `media_upload_begin` with `replace`, then finalize | New key `<version>.<ext>`; every content reference is rewritten to it (shown on the site after the next Publish) |
| Copy, Duplicate | `copyItems` (`media-copy.ts`) | Reserve rows, copy objects, confirm the ones that landed; usage is not copied |
| Download | `media_log` | Logged only |

Uploads left pending for a day are purged.

## 4. Explorer page

`/admin/media` (`src/admin/media-library/media-library-section.tsx`, top bar "Media"):

- Loads every live folder, ready file and usage row once (`useMediaLibrary`) and builds the tree with folder totals client-side (`buildMediaIndex` in `explorer/media-index.ts`).
- Rail: All files and each top-level folder, with file counts (`MediaRail`). Breadcrumb with an Up button (`MediaBreadcrumb`). The folder sits in the URL (`?folder=<id>`).
- List or grid, remembered on the device (`useMediaView`). Columns: select, picture, Name, Type, Size, Used in, Modified. Folders come first and the sort applies inside each group (`sortRows` in `explorer/media-sort.ts`); folder size and date are the totals of what they hold. 50 rows a page, with the kit pager.
- Selection: click, Shift+click, Cmd/Ctrl+click, the checkboxes, Cmd/Ctrl+A (`selectWithPointer`).
- Keys on an item (`explorerKeyAction`): Enter opens, F2 renames, Space previews, Backspace or Alt+↑ goes up, arrows move focus. Opening a folder focuses its first item; going up focuses the folder you left.
- Rename in place on F2, double-click on the name or the right-click menu; a clash or a bad name shows under the field and keeps it open. New folder makes "Untitled folder" and opens its name.
- Preview in the kit's detail pane: the picture (click to zoom) or video, ← and → step through the folder's files, details, and Used in with a link to each project, About or the Map.
- The right-click menu (`src/components/ui/context-menu.tsx`, Radix from `radix-ui`) holds Open, Preview, Rename, Cut, Copy, Paste into, Move to, Copy to, Duplicate, Star, Tags (files), Download, Share and Move to Trash.

### Upload

`src/admin/media-library/upload/`:

- Into the open folder: the Upload button (files), or files and whole folders dropped on the list. Dropped sub-folders are found or made once per drop (`folderResolver`); hidden files such as `.DS_Store` are left out (`filesFromEntries`).
- Types and sizes are checked before any request (`uploadProblem`, the same table as `private.media_upload_limit`); a type the browser leaves blank is read from the extension (`uploadMime`).
- Each file (`runUploadJob`): SHA-256 → if a live file has the same bytes, ask "Upload anyway" or "Skip" → `media_upload_begin` → if the name is taken, ask Replace, Keep both or Skip (one choice for every clash when there are several) → resumable upload with `tus-js-client` in 6 MB chunks under the owner's session → size in pixels and a 320 px webp thumbnail drawn on a canvas (`portfolio/assets/<id>/thumb.webp`; images only) → `media_upload_finalize`.
- Queue (`upload-store.ts`, zustand): three at a time; pause, resume and cancel while sending; retry from the failed step without sending the bytes twice. Cancel removes the new object and thumbnail and calls `media_upload_cancel`. The queue is module state and its panel sits in the admin layout, so uploads go on in other admin sections. The open library reloads once per burst of finished files.
- Do not send a replacement's thumbnail under a new key: the purge only knows `thumbnail_path`, so the old one would stay forever. It overwrites `thumb.webp`, and the list adds `?v=<version>` so the browser does not show the old picture.

### Move, copy and trash

`explorer/use-media-actions.ts`, `media-targets.ts`, `use-media-drag.ts`, `media-trash-view.tsx`:

- An action on an item works on the whole selection when the item is part of it, else on the item alone (`targetIds`).
- Move: drag onto a folder row, a top-level folder in the rail or a folder in the path (highlighted while over it); Option (Alt) while dropping copies. Also Cut and Paste (⌘X, ⌘V, or the menu), and "Move to…" with a folder tree. A folder cannot go inside itself, and a move to where the items already are is refused (`canDropInto`).
- Copy: ⌘C then Paste (into the open folder, or "Paste into this folder" on a folder's menu), "Copy to…", or Option-drag. Copying into the same folder is allowed and asks about the name.
- A name clash asks once — Replace, Keep both, Skip or Cancel — and the answer covers every clashing item (`MediaConflictDialog`). Replace sends the item already there to the Trash.
- After a move or a trash, a notice offers Undo for 10 s: a move goes back folder by folder (`undoGroups`, Keep both on a new clash); a trash is restored. The clipboard (`media-clipboard.ts`) is kept across folders and sections; cut items show faded.
- Trash (Delete, ⌘⌫ or the menu): when anything in it is used, a dialog lists each place with a link, and Cancel is the default (`MediaUsedDialog`).
- The Trash place (`?place=trash`): one row per trashed item (a folder carries what went with it), its size, when, days until it is deleted for good, and where Restore puts it (its old folder, or All files when that folder is gone). Delete forever and Empty Trash ask first, mark the rows, then ask the purge function to run; if it cannot, the rows show "Next clean-up" until the daily run.
- The public site: `fetchRows` (`src/content/snapshot/fetch-rows.ts`) calls `media_trashed_keys` and `dropTrashedMedia` drops `project_media` rows whose file is trashed and blanks poster, avatar, resume, skill icon and map model fields that point at one. A project without that migration answers PGRST202 and the build goes on unfiltered.
- Do not undo a move by moving everything to one folder: items came from different folders, so Undo makes one call per source folder.

### In forms

`picker/asset-picker.tsx`, `data/library-upload.ts`, `usage/project-media-panel.tsx`:

- "Choose from library" sits under every image and video field of a project (cover, hero, media blocks, gallery items), under the About avatar, and on the project Basics **Video URL** link (`links.video`). It does not sit on store, App Store, site, source or play links: those stay paste-only outbound or web-build URLs. The picker has Library (folders, search across every folder, type), Recent (30 newest) and Upload; a field takes one file (double-click chooses at once), a gallery's "Add from library" takes several and fills empty items first, then appends (`galleryWithFiles`). It shows only files the field can take (`pickerAssets`).
- Choosing a file writes its public URL, kind and size into the row (`rowFromLibraryFile`); alt text stays. A video keeps its poster; a GIF is its own poster.
- A file dropped on a field goes into the library on Save (`applyMediaPendingUpload` → `uploadToLibrary`): the same checks, key, thumbnail and confirm as the Upload button, into `Projects/<slug>` (made when missing); a file whose bytes are already in the library is reused, not sent again; a taken name gets " (n)". The picker's Upload tab does the same at once. The avatar uploads into `Profile` when dropped.
- Save never deletes a file: removing or replacing media only changes the row. The library and its Trash own each file.
- Under the project editor, "Media in the library" lists the files the saved project uses, by field (cover, hero, page blocks, posters), each with "Show in library", which opens the file's folder with the file selected (`?asset=`).
- Do not delete a storage object from a form: other rows may point at the same file, and the library row would then name a file that is gone.

### Health

`health/` (`media-health.ts`, `use-media-health.ts`, `media-health-view.tsx`), the rail's Health place (`?place=health`), migration `20261209130000_media_library_health.sql`:

- Storage: the bucket's real size (`media_bucket_size()`, from `storage.objects`, so thumbnails, old versions, the Trash and files the backfill has not listed count) against the Free plan's 1 GB, with a bar that turns to the signal colour at 80%. Split by top folder and by type from live library files; the rest of the bucket is one line (`storageSplit`).
- Unused: live files with no row in `media_usage` (repository pages count as use), biggest first; pick several and move them to the Trash with Undo (`unusedAssets`).
- Broken: `media_broken_refs()` lists each reference whose key has no object (for a repository prefix, no object under it), or whose library file is in the Trash. Each line names the place with a link, the field, the key and the problem.
- Duplicates: live files with the same checksum (`duplicateGroups`); the suggested file to keep is the most used, then the oldest, and the owner can pick another. Merge (`media_merge(keep, drop[])`) rewrites every reference to the others and to their old versions to the kept file's key (each reference keeps its form, URL or bare key), moves the others to the Trash and logs `merge`. It refuses files with other bytes (`not_duplicate`) and files a repository page loads (`in_repo`).
- Do not empty the Trash after a Merge before the next Publish: the live site still loads the merged files' URLs until the rebuild.

### Versions and share links

`versions/media-versions.tsx`, `share/`, `data/media-share-rpc.ts`, migration `20261209140000_media_library_share.sql`, Edge Function `supabase/functions/media/` (`POST /share`), public page `src/plain/share/`:

- Versions: the file preview lists every version Replace kept (`media_asset_versions`, which now also stores each version's type and size). Restore (`media_version_restore`) makes one current again: the file takes that version's key, type, size and checksum, and every reference to the current key is rewritten, as Replace does; a notice offers Undo. The site changes at the next Publish.
- Share: "Share…" on a file's preview or on any file or folder's menu opens a dialog to make a link, with an optional password (4 to 200 characters, stored as a bcrypt hash), an expiry (never, 1, 7 or 30 days) and a download switch. The new link is copied. The dialog lists the item's links with Copy and Revoke; the Shared place (`?place=shares`) lists every link not revoked, with views and the last open.
- A token is 24 URL-safe characters from 18 random bytes. The owner reads links through column grants that leave out `password_hash` (`has_password` says whether there is one).
- The page `/s/<token>` (`SharePage`, lazy, in `src/app/app-routes.tsx`, served by the 404 fallback) calls `media` at `/share` with `fetch` only, so no Supabase client enters the public bundle. It asks for the password when needed, shows images and videos (a folder link lists its live files, sub-folders included, with their path), offers Download (`?download=` on the public URL) when allowed, and sets `noindex`. Copy is in `src/i18n/share-messages.ts`, English and Vietnamese.
- `media` `/share` (`verify_jwt = false`, CORS for the site origins) checks the token shape, hashes the first forwarded IP with `TRACKING_IP_HASH_SALT`, and calls `media_share_open`, which only `service_role` may run. The database answers with a status instead of raising, so failures are kept: a wrong password or an unknown token counts as a failure, and five in 15 minutes lock that IP hash out (`rate_limited`), even with the right password. Only a successful open counts as a view.
- Do not treat a password as protecting the file: the bucket is public, so anyone who has a file's raw URL can open it. Nobody but the owner can list the bucket's keys: migration `20261210120000_media_storage_no_public_list.sql` drops the old `media_public_read` policy (D82), which let anyone with the anon key list every key, trashed and shared files included. Public URLs need no SELECT policy. The password and the download switch guard the link's page only, and the dialog says so.

### Search, marks and tools

`tools/`, `explorer/media-search.ts`, `explorer/use-item-actions.ts`, `download/`, `data/media-marks-rpc.ts`, migration `20261210100000_media_library_marks.sql`:

- Search (`MediaSearchBar`, `searchRows`): the text matches file and folder names and tag names across the whole library; filters narrow files by type, tag, used or unused, and a modified date range. Filters sit in the URL (`?q=&type=&tag=&used=&from=&to=`), so a search survives reload and can be linked; opening a folder clears them. Results show each file's own row, and the menu and keys work on them as in a folder.
- Stars and tags: Star (menu, S, or the bulk bar) sets `starred_at` on the folder or file through `media_star`. Tags… opens `TagDialog`, which puts a tag on the chosen files or takes it off (`media_tag`); a name matches an existing tag whatever its case, and a tag no file carries is deleted. Names show a star and tag chips (`MediaMarks`).
- Starred and Recent are rail places (`?place=starred|recent`): starred items newest star first, and the 50 files changed most recently (upload, replace, rename, move set `updated_at`).
- Shortcuts on an item, without a modifier: C copy, X cut, V paste, D duplicate (a copy into the same folder, keeping both names), S star; besides Enter, F2, Space, Backspace or Alt+↑, Delete and Cmd/Ctrl+A, X, C, V.
- Bulk bar (`MediaBulkBar`) when two or more items are selected: Move to, Copy to, Star or Unstar, Tags, Download zip, Move to Trash, Clear selection.
- Download (`useMediaDownload`): one file saves from its public URL with `?download=`; anything else becomes a zip built in the browser with `fflate` (`buildZip`, stored, not recompressed; folders keep their sub-folders; clashing names get " (2)"). Above 500 MB it asks first. Both are logged (`media_log`).
- Command menu (`MediaCommandMenu`): Cmd/Ctrl+K anywhere on the page opens a list of places, the actions "New folder here" and "Search the library for …", and folders and files whose name matches; Enter runs, arrows move.
- Activity (`?place=activity`, `MediaActivityView`): `media_audit_log` newest first, 100 a page, filtered by action and date. Export CSV writes every matching row, with IP and user agent; a cell that starts with `=`, `+`, `-` or `@` is written as text.
- Notices (`MediaNoticesView`), worked out on load: share links that expire within 3 days, Trash items purged within 3 days, and storage at 80% of the quota or more, each with a button to the place.

### QA (phase 11)

- Seen in the browser at 1440 and 500 px on the local stack, signed in with "Sign in on this machine" from the `vite-local-owner` run in `.claude/launch.json`. The `functions` run there serves the Edge Functions locally, so `/s/<token>` opened a real link (wrong password refused, right one shows the file and Download).
- A code review and a security review read phases 0 to 10. Fixed from them, with a test each that fails without the fix (migration `20261210110000_media_library_review_fixes.sql`, D81):
  - Copy with Replace into the item's own folder trashed the item; it now keeps both.
  - Replace in Move or Copy trashed a used file, which the next Publish would drop; it now refuses with `in_use`.
  - Restore returned the count of its last item only.
  - `media-share` read the first `x-forwarded-for` value, which a client can write, so it could dodge the rate limit; it reads `cf-connecting-ip` first, opens one attempt per IP hash at a time (advisory lock) and hashes passwords at bcrypt cost 10.
  - The snapshot read at most 1000 trashed keys (PostgREST `max_rows`); `readTrashedKeys` pages.
  - A folder named `.` or `..` became a path that climbs out of a zip, and a file in a chosen folder could go in twice.
  - Space on a row's checkbox opened the preview instead of ticking it; a search from Trash or Activity stayed on that place; a failed or cancelled paste lost the cut; New folder and Upload in search, Starred or Recent went to a hidden folder.
- Fixed from the browser pass: the search controls took the full width each; a star changed the file's Modified date (the `updated_at` trigger now skips a change to `starred_at` alone); the rail marked a folder current during a search; Activity showed no time and raw ids; `/s/<token>` stayed under the first-paint backdrop; `media-share` refused the 5174 dev origin.

## 5. Backfill

`scripts/media-backfill.mjs` (planning in `scripts/lib/media-backfill-plan.mjs`, tests in `tests/scripts/media-backfill-plan.test.ts`):

- Dry run by default; `--apply` writes; `--checksums` downloads every object once for SHA-256; `--report <file>` writes the report instead of printing it. Needs `SUPABASE_SERVICE_ROLE_KEY`; `SUPABASE_URL` defaults to the hosted project.
- Lists the bucket, makes one folder per key prefix and one asset per object not yet an asset (idempotent), rewrites `media_static_refs` from `public/`, and prints Unused, Broken and Duplicates.
- Never moves, renames or deletes an object. A name with a character a folder or file name cannot hold becomes `_` in the shown name only; the key is kept.

Baseline measured on hosted on 2026-12-09, before the backfill: 456 objects (675 MB of the Free plan's 1 GB); 202 distinct referenced keys, none broken; 191 of 393 `portfolio/v4/` objects (104 MB) and all of `portfolio/apk/`, `portfolio/zip/` and `portfolio/legacy/` (256 MB) referenced by nothing; `portfolio/games/` used only by `public/Games/*`.

## 6. Rules

- Do not move or rename an object to reorganise the library: the public URL is the key that content and prod use, so a moved object breaks every page that shows it. Move the row instead.
- Do not match usage on the stored URL text: the same object is reached from different hosts (local and hosted). Match on the key from `public.media_key`.
- Do not count a repository file's reference as an exact key: the game pages load folders, so every object under the prefix is in use.

## 7. Purge

`supabase/functions/media/` (`purge.ts`, tests in `tests/supabase/media-purge.test.ts`) at `POST /purge` asks `media_purge_due()` what is due (trashed past `purge_after`, uploads pending for a day, versions past `max_versions`, never a key an asset that stays still holds), removes those objects through the Storage API in batches of 100, then calls `media_purge_done`. If Storage refuses, no row is deleted and the next run retries. It accepts the header `x-media-purge-secret` equal to the function secret `MEDIA_PURGE_SECRET`, or an owner session. Share opens at `POST /share` on the same worker (D83).

pg_cron runs `media-purge-daily` at 03:17 UTC. It reads the URL and the secret from Vault and does nothing until both exist. Hosted (2026-12-10): `MEDIA_PURGE_SECRET`, Vault `media_purge_url` / `media_purge_secret`, and `media` are set. To recreate elsewhere:

1. Choose a long random secret; set it as the function secret `MEDIA_PURGE_SECRET` (`supabase secrets set`).
2. In SQL: `select vault.create_secret('<project url>/functions/v1/media/purge', 'media_purge_url');` and `select vault.create_secret('<the secret>', 'media_purge_secret');`.
3. Deploy: `supabase functions deploy media --no-verify-jwt`.

## 8. Plan (approved 2026-12-09)

| Phase | Scope | State |
|---|---|---|
| 0 | "0 rows" and one-image gallery fix in the project editor | Built (`docs/features/projects/README.md`) |
| 2 | Tables, usage view, RLS, backfill | Built locally |
| 3 | Owner functions, client data layer, `media` Edge Function `/purge`, pg_cron | Built locally |
| 4 | Explorer page: rail, breadcrumb, table and grid, rename, preview | Built locally |
| 5 | Upload queue with TUS resume, thumbnails, checksum reuse | Built locally |
| 6 | Drag to move, cut, copy and paste, undo, trash dialog and page, snapshot placeholder | Built locally |
| 7 | `AssetPicker` in the project and About forms, project Media panel, Used in | Built locally |
| 8 | Storage health: Unused, Broken, Duplicates, Merge, quota | Built locally |
| 9 | Versions, share links and `/s/:token` | Built locally |
| 10 | Search, command menu, stars, tags, shortcuts, bulk bar, zip, activity, notices | Built locally |
| 11 | QA against the acceptance list | Done locally |

Approved by the owner on 2026-12-09: the owner SELECT policy on `storage.objects`, `pg_cron` and `pg_net`, and the packages `tus-js-client` and `fflate`. Hosted apply (2026-12-10): review-fix SQL, migration history repair for media versions, `MEDIA_PURGE_SECRET` + Vault names, Edge Functions, backfill `--apply`.

## Known gaps

- The migration is applied to the local stack by hand (`psql`), because `supabase migration up` stops at `20261207000000_insights_enhanced.sql` on this machine. Hosted media schema and functions are live; older non-media migration history still diverges (remote-only Dec 7 dashboard versions vs local `insights_enhanced`), so a full `db push` still needs a separate repair.
- Local `service_role` has no SELECT on the content tables (hosted has), so a local backfill needs a local grant first.
- The backfill leaves `width` and `height` empty; images get them when the explorer or an upload reads them.
- The purge function has unit tests only; it has not run on the local edge runtime or on hosted.
- Closing the tab mid-upload leaves a pending row that keeps its name until the daily purge (rows pending over a day). There is no folder picker button; folders upload by drop only.
- Undo of a move that used Keep both leaves the new " (n)" name; Undo of Replace does not bring back the item Replace sent to the Trash (restore it from the Trash). Replace in Move or Copy refuses (`in_use`) when the item it would trash, or a file in that folder, is used on the site; choose Keep both.
- Paste with ⌘V needs focus on an item; in an empty folder use the Paste button.
- The purge function did not run on this machine, so Delete forever was seen to mark rows only; object removal is covered by the function's unit tests.
- Videos, PDFs and GLB files get no thumbnail. The duplicate check only finds files that have a checksum: uploads have one, backfilled files only after `--checksums`.
- The explorer reads the whole library at once; past a few thousand files it needs per-folder reads (`useMediaLibrary`).
- Checked in the browser on the local stack only (local images and 13 MB generated files); not against hosted data or hosted Storage's resumable endpoint.
- The picker has no Starred tab and no tag filter. The project Media panel shows saved usage only; it updates after Save.
- The Explore map model upload (`explore-map-model-panel.tsx`) still writes and deletes bucket keys directly, outside the library.
- A dropped file uploads on Save one file at a time, with no progress bar in the field.
- The Health report reads every file on load (the library's one read); Broken and the bucket size are one call each. The Storage split counts live library files only; versions and thumbnails are in the "outside the library" line.
- Merge cannot rewrite references held by repository pages (`public/Games/*`); those files are refused.
- The thumbnail is one file per asset (`thumb.webp`), overwritten by Replace before the new version is final: after restoring an older version it still shows the newest upload, a Replace that fails at the last step leaves the new thumbnail, and replacing an image with a video keeps the image's thumbnail. Per-version thumbnails would fix all three.
- The rail's Shared entry shows no count, and a link to a file that went to the Trash stays listed (as "In the Trash or deleted") until revoked; its page answers "not found".
- Search runs over the rows already loaded, not a database function as the plan said; it is fine at today's few hundred files and should move to SQL past a few thousand (`searchRows`).
- The zip is held in memory until saved; past the 500 MB warning a streamed save would be needed.
- The storage notice counts current files and the Trash, not older versions, so it can read lower than Health.
- Pausing an upload gives up its place in the queue (three at a time), so resuming can run four or more together.
- The snapshot check compared storage URLs on the local stack (one reference) only; hosted now has the media functions and a backfilled library, but a hosted snapshot rebuild has not been re-checked after this apply.
