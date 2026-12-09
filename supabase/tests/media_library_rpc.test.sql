BEGIN;

SELECT plan(26);

\set owner_id 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa'

TRUNCATE public.media_assets, public.media_folders, public.media_audit_log CASCADE;

INSERT INTO private.owner (user_id) VALUES (:'owner_id'::uuid) ON CONFLICT (user_id) DO NOTHING;
INSERT INTO storage.buckets (id, name, public) VALUES ('media', 'media', true) ON CONFLICT (id) DO NOTHING;

INSERT INTO public.category (id, slug, label, sort, published)
VALUES ('cat-rpc-test', 'rpc-test', '{"en": "Rpc"}'::jsonb, 98, true) ON CONFLICT (id) DO NOTHING;
INSERT INTO public.project (
  id, slug, title, headline, category_id, engine, started_on, highlights, tech, links, metrics, featured, published, sort
)
VALUES ('proj-rpc-test', 'rpc-test', 'Rpc', '{"en": "H"}'::jsonb, 'cat-rpc-test', 'unity', '2024-01',
  '[]'::jsonb, ARRAY[]::text[], '{}'::jsonb, '[]'::jsonb, false, true, 98);

-- An existing object, as the backfill leaves it.
INSERT INTO public.media_assets (id, name, storage_path, mime_type, size_bytes, status)
VALUES ('11111111-1111-1111-1111-111111111111', 'cover.png', 'portfolio/v4/rpc/cover.png', 'image/png', 10, 'ready');
INSERT INTO public.media_asset_versions (asset_id, version, storage_path)
VALUES ('11111111-1111-1111-1111-111111111111', 1, 'portfolio/v4/rpc/cover.png');
INSERT INTO public.project_media (id, project_id, slot, kind, path, alt, speed, sort)
VALUES ('pm-rpc-test', 'proj-rpc-test', 'cover', 'image',
  'https://x.supabase.co/storage/v1/object/public/media/portfolio/v4/rpc/cover.png', '{"en": "C"}'::jsonb, 'auto', 1);

SET request.jwt.claims TO '{"sub": "bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb", "role": "authenticated"}';
SET LOCAL ROLE authenticated;
SELECT throws_ok($$ SELECT public.media_folder_create(NULL, 'X') $$, '42501', 'not_owner', 'a visitor cannot create');
SELECT throws_ok($$ SELECT public.media_purge_due() $$, '42501', NULL, 'only the purge function lists purges');

RESET ROLE;
SET request.jwt.claims TO '{"sub": "aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa", "role": "authenticated"}';
SET LOCAL ROLE authenticated;

SELECT is(public.media_folder_create(NULL, 'Projects') ->> 'name', 'Projects', 'the owner creates a folder');
SELECT is(public.media_folder_create(NULL, 'projects') ->> 'name', 'projects (1)', 'a taken name gets a number');
SELECT throws_ok($$ SELECT public.media_folder_create(NULL, 'a:b') $$, '22023', 'bad_name', 'forbidden characters');

CREATE TEMP TABLE ids AS
SELECT
  (SELECT id FROM public.media_folders WHERE name = 'Projects') AS projects,
  (public.media_folder_create((SELECT id FROM public.media_folders WHERE name = 'Projects'), 'rpc') ->> 'id')::uuid AS child;

SELECT throws_ok(
  $$ SELECT public.media_rename('folder', '99999999-9999-9999-9999-999999999999', 'x') $$, 'P0002', 'not_found',
  'renaming an unknown folder fails'
);
SELECT lives_ok($$ SELECT public.media_rename('folder', (SELECT projects FROM ids), 'Work') $$, 'rename a folder');
SELECT throws_ok(
  $$ SELECT public.media_rename('folder', (SELECT projects FROM ids), 'projects (1)') $$, '23505', 'name_taken',
  'rename to a taken name'
);
SELECT throws_ok(
  $$ SELECT public.media_move(ARRAY[(SELECT projects FROM ids)], NULL, (SELECT child FROM ids), NULL) $$,
  '22023', 'move_into_self', 'a folder cannot move into its own child'
);

SELECT is(
  jsonb_array_length(public.media_move(NULL, ARRAY['11111111-1111-1111-1111-111111111111'::uuid],
    (SELECT child FROM ids), NULL) -> 'moved'),
  1, 'move a file into a folder'
);
SELECT is(
  (SELECT path FROM public.project_media WHERE id = 'pm-rpc-test'),
  'https://x.supabase.co/storage/v1/object/public/media/portfolio/v4/rpc/cover.png',
  'moving never touches the URL content uses'
);

SELECT throws_ok(
  $$ SELECT public.media_upload_begin((SELECT child FROM ids), 'cover.png', 'image/png', 100, NULL) $$,
  '23505', 'name_conflict', 'an upload over a live name asks first'
);
SELECT throws_ok(
  $$ SELECT public.media_upload_begin(NULL, 'a.exe', 'application/x-msdownload', 100, NULL) $$,
  '22023', 'type_not_allowed', 'only the admin''s accepted types'
);
SELECT throws_ok(
  $$ SELECT public.media_upload_begin(NULL, 'big.png', 'image/png', 9 * 1024 * 1024, NULL) $$,
  '22023', 'too_large', 'an image over 8 MB is refused'
);

CREATE TEMP TABLE up AS SELECT public.media_upload_begin(NULL, 'new.png', 'image/png', 100, NULL) AS r;
SELECT matches((SELECT r ->> 'storage_path' FROM up), '^portfolio/assets/[0-9a-f-]+/1\.png$', 'new key by asset id');
SELECT throws_ok(
  $$ SELECT public.media_upload_finalize((SELECT (r ->> 'asset_id')::uuid FROM up), 1, (SELECT r ->> 'storage_path' FROM up),
     'image/png', 100, 'abc', 4, 4, NULL) $$,
  'P0002', 'object_missing', 'finalize needs the object in Storage'
);

RESET ROLE;
INSERT INTO storage.objects (bucket_id, name) SELECT 'media', r ->> 'storage_path' FROM up;
SET LOCAL ROLE authenticated;
SELECT lives_ok(
  $$ SELECT public.media_upload_finalize((SELECT (r ->> 'asset_id')::uuid FROM up), 1, (SELECT r ->> 'storage_path' FROM up),
     'image/png', 100, 'abc', 4, 4, NULL) $$,
  'finalize once the object exists'
);
SELECT is(
  (SELECT status FROM public.media_assets WHERE id = (SELECT (r ->> 'asset_id')::uuid FROM up)), 'ready', 'upload is ready'
);

CREATE TEMP TABLE rep AS
SELECT public.media_upload_begin((SELECT child FROM ids), 'cover.png', 'image/png', 50, 'replace') AS r;
SELECT is((SELECT (r ->> 'version')::int FROM rep), 2, 'replace makes version 2');
RESET ROLE;
INSERT INTO storage.objects (bucket_id, name) SELECT 'media', r ->> 'storage_path' FROM rep;
SET LOCAL ROLE authenticated;
SELECT lives_ok(
  $$ SELECT public.media_upload_finalize('11111111-1111-1111-1111-111111111111', 2, (SELECT r ->> 'storage_path' FROM rep),
     'image/png', 50, 'def', 8, 8, NULL) $$,
  'finalize the replacement'
);
SELECT is(
  (SELECT public.media_key(path) FROM public.project_media WHERE id = 'pm-rpc-test'),
  (SELECT r ->> 'storage_path' FROM rep),
  'replace points content at the new version'
);

SELECT is(public.media_trash(ARRAY[(SELECT child FROM ids)], NULL), 2, 'trash a folder with its file');
SELECT is(
  (SELECT trash_root FROM public.media_assets WHERE id = '11111111-1111-1111-1111-111111111111'),
  (SELECT child FROM ids), 'the file is trashed with its folder'
);
SELECT is(public.media_trash(ARRAY[(SELECT projects FROM ids)], NULL), 1, 'trash the parent afterwards');
SELECT is(public.media_restore(ARRAY[(SELECT child FROM ids)]), 2, 'restore the child folder and its file');
SELECT is(
  (SELECT parent_id FROM public.media_folders WHERE id = (SELECT child FROM ids)), NULL,
  'a folder whose parent is still in the trash comes back at the top'
);

SELECT * FROM finish();
ROLLBACK;
