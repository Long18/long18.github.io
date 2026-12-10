BEGIN;

SELECT plan(15);

\set owner_id 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa'
\set other_id 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb'

TRUNCATE public.media_assets, public.media_folders, public.media_static_refs CASCADE;

INSERT INTO private.owner (user_id)
VALUES (:'owner_id'::uuid)
ON CONFLICT (user_id) DO NOTHING;

INSERT INTO public.category (id, slug, label, sort, published)
VALUES ('cat-media-test', 'media-test', '{"en": "Media"}'::jsonb, 99, true)
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.project (
  id, slug, title, headline, category_id, engine, started_on, highlights, tech, links, metrics, featured, published, sort
)
VALUES (
  'proj-media-test', 'media-test', 'Media Test', '{"en": "H"}'::jsonb, 'cat-media-test', 'unity', '2024-01',
  '[]'::jsonb, ARRAY[]::text[], '{}'::jsonb, '[]'::jsonb, false, true, 99
);

INSERT INTO public.project_media (id, project_id, slot, kind, path, alt, speed, sort)
VALUES (
  'pm-media-test', 'proj-media-test', 'cover', 'image',
  'https://x.supabase.co/storage/v1/object/public/media/portfolio/v4/media-test/cover.png',
  '{"en": "Cover"}'::jsonb, 'auto', 1
);

INSERT INTO public.media_assets (id, name, storage_path, status)
VALUES
  ('11111111-1111-1111-1111-111111111111', 'cover.png', 'portfolio/v4/media-test/cover.png', 'ready'),
  ('22222222-2222-2222-2222-222222222222', 'docs.wasm', 'portfolio/games/Test/Build/docs.wasm', 'ready'),
  ('33333333-3333-3333-3333-333333333333', 'old.png', 'portfolio/legacy/old.png', 'ready');

UPDATE public.media_assets SET deleted_at = now() WHERE id = '33333333-3333-3333-3333-333333333333';

INSERT INTO public.media_static_refs (key_prefix, source_file)
VALUES ('portfolio/games/Test/Build', 'public/Games/Test/index.html');

SET LOCAL ROLE anon;
SELECT throws_ok($$ SELECT * FROM public.media_assets $$, '42501', NULL, 'anon cannot read assets');
SELECT throws_ok($$ SELECT * FROM public.media_usage $$, '42501', NULL, 'anon cannot read usage');
SELECT results_eq(
  $$ SELECT * FROM public.media_trashed_keys() $$,
  $$ VALUES ('portfolio/legacy/old.png'::text) $$,
  'anon reads only the keys of trashed assets'
);

RESET ROLE;
SET request.jwt.claims TO '{"sub": "bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb", "role": "authenticated"}';
SET LOCAL ROLE authenticated;
SELECT is((SELECT count(*)::int FROM public.media_assets), 0, 'a visitor sees no assets');
SELECT throws_ok(
  $$ INSERT INTO public.media_folders (name) VALUES ('Hack') $$,
  '42501',
  NULL,
  'a visitor cannot create a folder'
);
SELECT is((SELECT count(*)::int FROM public.media_audit_log), 0, 'a visitor sees no audit log');

RESET ROLE;
SET request.jwt.claims TO '{"sub": "aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa", "role": "authenticated"}';
SET LOCAL ROLE authenticated;
SELECT lives_ok(
  $$ INSERT INTO public.media_folders (id, name) VALUES ('44444444-4444-4444-4444-444444444444', 'Projects') $$,
  'the owner creates a folder'
);
SELECT throws_ok(
  $$ INSERT INTO public.media_folders (name) VALUES ('projects') $$,
  '23505',
  NULL,
  'folder names are unique per parent, ignoring case'
);
SELECT throws_ok(
  $$ INSERT INTO public.media_folders (name) VALUES ('a/b') $$,
  '23514',
  NULL,
  'a folder name cannot hold a slash'
);
SELECT throws_ok(
  $$ UPDATE public.media_folders SET parent_id = id WHERE id = '44444444-4444-4444-4444-444444444444' $$,
  '23514',
  NULL,
  'a folder cannot be its own parent'
);
SELECT results_eq(
  $$ SELECT entity_type, entity_id, field FROM public.media_usage
     WHERE asset_id = '11111111-1111-1111-1111-111111111111' $$,
  $$ VALUES ('project'::text, 'proj-media-test'::text, 'cover'::text) $$,
  'a full public URL in project_media is the cover asset''s usage'
);
SELECT results_eq(
  $$ SELECT entity_type, entity_id FROM public.media_usage
     WHERE asset_id = '22222222-2222-2222-2222-222222222222' $$,
  $$ VALUES ('static'::text, 'public/Games/Test/index.html'::text) $$,
  'a repository file that loads a key prefix uses every object under it'
);
SELECT is(
  (SELECT count(*)::int FROM public.media_usage WHERE asset_id = '33333333-3333-3333-3333-333333333333'),
  0,
  'an asset nothing points at has no usage'
);
SELECT is(
  (SELECT trash_retention_days FROM public.media_settings),
  30,
  'trash keeps items for 30 days by default'
);

SELECT is(
  (SELECT count(*)::integer FROM pg_policies WHERE schemaname = 'storage' AND tablename = 'objects'
     AND cmd = 'SELECT' AND roles && ARRAY['anon'::name]),
  0, 'no policy lets anon list storage objects');

SELECT * FROM finish();
ROLLBACK;
