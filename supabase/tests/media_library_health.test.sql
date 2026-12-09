BEGIN;

SELECT plan(11);

\set owner_id 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa'

TRUNCATE public.media_assets, public.media_folders, public.media_audit_log, public.media_static_refs CASCADE;
INSERT INTO private.owner (user_id) VALUES (:'owner_id'::uuid) ON CONFLICT (user_id) DO NOTHING;

INSERT INTO public.media_assets (id, name, storage_path, mime_type, size_bytes, checksum_sha256, status, deleted_at) VALUES
  ('a0000000-0000-4000-8000-000000000001', 'a.png', 'portfolio/t/a.png', 'image/png', 100, 'c1', 'ready', NULL),
  ('a0000000-0000-4000-8000-000000000002', 'b.png', 'portfolio/t/b.png', 'image/png', 100, 'c1', 'ready', NULL),
  ('a0000000-0000-4000-8000-000000000003', 'c.png', 'portfolio/t/c.png', 'image/png', 100, 'c2', 'ready', NULL),
  ('a0000000-0000-4000-8000-000000000004', 'g.png', 'portfolio/games/x/g.png', 'image/png', 100, 'c1', 'ready', NULL),
  ('a0000000-0000-4000-8000-000000000005', 't.png', 'portfolio/t/t.png', 'image/png', 100, 'c3', 'ready', now());
INSERT INTO public.media_asset_versions (asset_id, version, storage_path, size_bytes)
VALUES ('a0000000-0000-4000-8000-000000000002', 1, 'portfolio/t/b-v1.png', 100);
INSERT INTO storage.objects (bucket_id, name, metadata)
SELECT 'media', k, '{"size": 100}'::jsonb
FROM unnest(ARRAY['portfolio/t/a.png', 'portfolio/t/b.png', 'portfolio/t/b-v1.png', 'portfolio/t/c.png',
  'portfolio/games/x/g.png', 'portfolio/t/t.png']) AS k;
INSERT INTO public.media_static_refs (key_prefix, source_file) VALUES
  ('portfolio/games/x', 'public/Games/x/index.html'),
  ('portfolio/games/none', 'public/Games/none/index.html');
INSERT INTO public.skill (id, name, "group", icon_path, featured, sort) VALUES
  ('zz-health-1', 'S1', 'tool', 'http://127.0.0.1:54321/storage/v1/object/public/media/portfolio/t/b.png', false, 901),
  ('zz-health-2', 'S2', 'tool', 'portfolio/t/b-v1.png', false, 902),
  ('zz-health-3', 'S3', 'tool', 'portfolio/t/missing.png', false, 903),
  ('zz-health-4', 'S4', 'tool', 'portfolio/t/t.png', false, 904);

SELECT ok(NOT has_function_privilege('anon', 'public.media_merge(uuid, uuid[])', 'EXECUTE'), 'anon cannot merge');

SET request.jwt.claims TO '{"sub": "bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb", "role": "authenticated"}';
SET LOCAL ROLE authenticated;
SELECT throws_ok($$ SELECT * FROM public.media_broken_refs() $$, '42501', 'not_owner', 'a visitor gets no report');

RESET ROLE;
SET request.jwt.claims TO '{"sub": "aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa", "role": "authenticated"}';
SET LOCAL ROLE authenticated;

SELECT results_eq(
  $$ SELECT row_id, reason FROM public.media_broken_refs()
     WHERE storage_key LIKE 'portfolio/t/%' OR storage_key LIKE 'portfolio/games/%' ORDER BY row_id $$,
  $$ VALUES ('public/Games/none/index.html', 'missing'), ('zz-health-3', 'missing'), ('zz-health-4', 'trashed') $$,
  'a missing key, a trashed file and an empty repository prefix are broken; old versions and live files are not'
);

RESET ROLE;
CREATE TEMP TABLE expected_size AS
SELECT count(*)::bigint AS objects, coalesce(sum((metadata ->> 'size')::bigint), 0)::bigint AS bytes
FROM storage.objects WHERE bucket_id = 'media';
GRANT SELECT ON expected_size TO authenticated;
SET LOCAL ROLE authenticated;
SELECT results_eq($$ SELECT * FROM public.media_bucket_size() $$, $$ SELECT * FROM expected_size $$,
  'the bucket size counts every object');

SELECT throws_ok(
  $$ SELECT public.media_merge('a0000000-0000-4000-8000-000000000001', ARRAY['a0000000-0000-4000-8000-000000000003']::uuid[]) $$,
  '22023', 'not_duplicate', 'files with other bytes are not merged');
SELECT throws_ok(
  $$ SELECT public.media_merge('a0000000-0000-4000-8000-000000000001', ARRAY['a0000000-0000-4000-8000-000000000004']::uuid[]) $$,
  '22023', 'in_repo', 'a file a repository page loads is not merged');
SELECT throws_ok(
  $$ SELECT public.media_merge('a0000000-0000-4000-8000-000000000005', ARRAY['a0000000-0000-4000-8000-000000000002']::uuid[]) $$,
  '22023', 'not_found', 'a trashed file cannot be the one kept');
SELECT is(
  public.media_merge('a0000000-0000-4000-8000-000000000001', ARRAY['a0000000-0000-4000-8000-000000000002']::uuid[]),
  2, 'references to the file and to its old version are rewritten');

RESET ROLE;
SELECT results_eq(
  $$ SELECT icon_path FROM public.skill WHERE id IN ('zz-health-1', 'zz-health-2') ORDER BY id $$,
  $$ VALUES ('http://127.0.0.1:54321/storage/v1/object/public/media/portfolio/t/a.png'), ('portfolio/t/a.png') $$,
  'each reference keeps its form and points at the kept file');
SELECT ok((SELECT deleted_at IS NOT NULL FROM public.media_assets WHERE id = 'a0000000-0000-4000-8000-000000000002'),
  'the merged file is in the Trash');
SELECT ok(EXISTS (SELECT 1 FROM public.media_audit_log WHERE action = 'merge'), 'the merge is logged');

SELECT * FROM finish();
ROLLBACK;
