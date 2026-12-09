BEGIN;

SELECT plan(20);

\set owner_id 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa'

TRUNCATE public.media_assets, public.media_folders, public.media_audit_log, public.media_shares,
  public.media_share_attempts CASCADE;
INSERT INTO private.owner (user_id) VALUES (:'owner_id'::uuid) ON CONFLICT (user_id) DO NOTHING;

INSERT INTO public.media_folders (id, parent_id, name) VALUES
  ('f0000000-0000-4000-8000-000000000001', NULL, 'Shots'),
  ('f0000000-0000-4000-8000-000000000002', 'f0000000-0000-4000-8000-000000000001', 'Day 2');
INSERT INTO public.media_assets (id, folder_id, name, storage_path, mime_type, size_bytes, width, height,
  checksum_sha256, current_version, status) VALUES
  ('a0000000-0000-4000-8000-000000000001', 'f0000000-0000-4000-8000-000000000001', 'hero.webp',
    'portfolio/assets/a0000000-0000-4000-8000-000000000001/2.webp', 'image/webp', 200, 1600, 900, 'v2', 2, 'ready'),
  ('a0000000-0000-4000-8000-000000000002', 'f0000000-0000-4000-8000-000000000002', 'b.png',
    'portfolio/assets/a0000000-0000-4000-8000-000000000002/1.png', 'image/png', 50, 10, 10, 'b1', 1, 'ready'),
  ('a0000000-0000-4000-8000-000000000003', 'f0000000-0000-4000-8000-000000000001', 'gone.png',
    'portfolio/assets/a0000000-0000-4000-8000-000000000003/1.png', 'image/png', 50, 10, 10, 'g1', 1, 'ready');
UPDATE public.media_assets SET deleted_at = now() WHERE id = 'a0000000-0000-4000-8000-000000000003';
INSERT INTO public.media_asset_versions (asset_id, version, storage_path, size_bytes, checksum, mime_type, width, height)
VALUES
  ('a0000000-0000-4000-8000-000000000001', 1, 'portfolio/assets/a0000000-0000-4000-8000-000000000001/1.png', 100, 'v1',
    'image/png', 800, 450),
  ('a0000000-0000-4000-8000-000000000001', 2, 'portfolio/assets/a0000000-0000-4000-8000-000000000001/2.webp', 200, 'v2',
    'image/webp', 1600, 900);
INSERT INTO storage.objects (bucket_id, name)
VALUES ('media', 'portfolio/assets/a0000000-0000-4000-8000-000000000001/1.png'),
  ('media', 'portfolio/assets/a0000000-0000-4000-8000-000000000001/2.webp');
INSERT INTO public.skill (id, name, "group", icon_path, featured, sort) VALUES
  ('zz-share-1', 'S1', 'tool', 'https://x.supabase.co/storage/v1/object/public/media/portfolio/assets/a0000000-0000-4000-8000-000000000001/2.webp', false, 901);

SELECT ok(NOT has_function_privilege('anon', 'public.media_share_open(text, text, text)', 'EXECUTE'), 'anon cannot open a share in SQL');
SELECT ok(NOT has_function_privilege('authenticated', 'public.media_share_open(text, text, text)', 'EXECUTE'),
  'a signed-in user cannot skip the rate limit by calling it directly');
SELECT ok(NOT has_column_privilege('authenticated', 'public.media_shares', 'password_hash', 'SELECT'),
  'nobody reads password hashes through the API');

SET request.jwt.claims TO '{"sub": "bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb", "role": "authenticated"}';
SET LOCAL ROLE authenticated;
SELECT throws_ok($$ SELECT public.media_version_restore('a0000000-0000-4000-8000-000000000001', 1) $$, '42501',
  'not_owner', 'a visitor cannot restore a version');

RESET ROLE;
SET request.jwt.claims TO '{"sub": "aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa", "role": "authenticated"}';
SET LOCAL ROLE authenticated;
SELECT throws_ok($$ SELECT public.media_version_restore('a0000000-0000-4000-8000-000000000001', 2) $$, '22023',
  'bad_version', 'the current version cannot be restored');
SELECT is(public.media_version_restore('a0000000-0000-4000-8000-000000000001', 1), 1,
  'restoring version 1 rewrites the reference');
RESET ROLE;
SELECT results_eq(
  $$ SELECT storage_path, current_version, mime_type, size_bytes, width, height, checksum_sha256 FROM public.media_assets
     WHERE id = 'a0000000-0000-4000-8000-000000000001' $$,
  $$ VALUES ('portfolio/assets/a0000000-0000-4000-8000-000000000001/1.png', 1, 'image/png', 100::bigint, 800, 450, 'v1') $$,
  'the file takes the facts of the restored version');
SELECT is((SELECT icon_path FROM public.skill WHERE id = 'zz-share-1'),
  'https://x.supabase.co/storage/v1/object/public/media/portfolio/assets/a0000000-0000-4000-8000-000000000001/1.png',
  'the reference points at the restored key');

SET LOCAL ROLE authenticated;
SELECT throws_ok($$ SELECT public.media_share_create('asset', 'a0000000-0000-4000-8000-000000000001', 'abc', NULL, true) $$,
  '22023', 'bad_password', 'a password under 4 characters is refused');
SELECT throws_ok($$ SELECT public.media_share_create('asset', 'a0000000-0000-4000-8000-000000000003', NULL, NULL, true) $$,
  'P0002', 'not_found', 'a trashed file cannot be shared');
CREATE TEMP TABLE links (name text, token text, id uuid);
GRANT ALL ON links TO authenticated, service_role;
INSERT INTO links SELECT 'file', r ->> 'token', (r ->> 'id')::uuid
  FROM public.media_share_create('asset', 'a0000000-0000-4000-8000-000000000001', 'open sesame', NULL, false) AS r;
INSERT INTO links SELECT 'folder', r ->> 'token', (r ->> 'id')::uuid
  FROM public.media_share_create('folder', 'f0000000-0000-4000-8000-000000000001', NULL, now() + interval '1 day', true) AS r;
SELECT ok((SELECT bool_and(token ~ '^[A-Za-z0-9_-]{24}$') FROM links), 'tokens are 24 URL-safe characters');
SELECT ok((SELECT has_password FROM public.media_shares WHERE id = (SELECT id FROM links WHERE name = 'file')),
  'the owner sees that a link has a password');

RESET ROLE;
SET LOCAL ROLE service_role;
SELECT is(public.media_share_open((SELECT token FROM links WHERE name = 'file'), NULL, 'ip1') ->> 'status', 'password',
  'a link with a password asks for it');
SELECT is(public.media_share_open((SELECT token FROM links WHERE name = 'file'), 'wrong', 'ip1') ->> 'status',
  'wrong_password', 'a wrong password is refused');
SELECT is(
  public.media_share_open((SELECT token FROM links WHERE name = 'file'), 'open sesame', 'ip1')
    #>> '{files,0,key}',
  'portfolio/assets/a0000000-0000-4000-8000-000000000001/1.png', 'the right password opens the current file');
SELECT results_eq(
  $$ SELECT f ->> 'path', f ->> 'name'
     FROM jsonb_array_elements(public.media_share_open((SELECT token FROM links WHERE name = 'folder'), NULL, 'ip2') -> 'files') AS f $$,
  $$ VALUES ('', 'hero.webp'), ('Day 2/', 'b.png') $$,
  'a folder link lists its live files, sub-folders included, without the Trash');
SELECT is((SELECT view_count FROM public.media_shares WHERE id = (SELECT id FROM links WHERE name = 'file')), 1,
  'only an open that succeeds counts as a view');
SELECT is(public.media_share_open('unknown-token-unknown-tok', NULL, 'ip1') ->> 'status', 'not_found',
  'an unknown token is not found');
SELECT public.media_share_open('unknown-token-unknown-tok', NULL, 'ip1');
SELECT public.media_share_open('unknown-token-unknown-tok', NULL, 'ip1');
SELECT public.media_share_open('unknown-token-unknown-tok', NULL, 'ip1');
SELECT is(public.media_share_open((SELECT token FROM links WHERE name = 'file'), 'open sesame', 'ip1') ->> 'status',
  'rate_limited', 'five failures in 15 minutes lock that IP hash out, even with the right password');

RESET ROLE;
SET request.jwt.claims TO '{"sub": "aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa", "role": "authenticated"}';
SET LOCAL ROLE authenticated;
SELECT public.media_share_revoke((SELECT id FROM links WHERE name = 'folder'));
RESET ROLE;
SET LOCAL ROLE service_role;
SELECT is(public.media_share_open((SELECT token FROM links WHERE name = 'folder'), NULL, 'ip3') ->> 'status', 'not_found',
  'a revoked link no longer opens');

SELECT * FROM finish();
ROLLBACK;
