BEGIN;

SELECT plan(11);

\set owner_id 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa'

TRUNCATE public.media_assets, public.media_folders, public.media_audit_log, public.media_tags CASCADE;
INSERT INTO private.owner (user_id) VALUES (:'owner_id'::uuid) ON CONFLICT (user_id) DO NOTHING;
INSERT INTO public.media_folders (id, name) VALUES ('f0000000-0000-4000-8000-000000000001', 'Shots');
INSERT INTO public.media_assets (id, name, storage_path, status, updated_at) VALUES
  ('a0000000-0000-4000-8000-000000000001', 'a.png', 'portfolio/m/a.png', 'ready', '2026-01-01T00:00:00Z'),
  ('a0000000-0000-4000-8000-000000000002', 'b.png', 'portfolio/m/b.png', 'ready', '2026-01-01T00:00:00Z');

SELECT ok(NOT has_function_privilege('anon', 'public.media_tag(uuid[], text, boolean)', 'EXECUTE'), 'anon cannot tag');
SELECT ok(NOT has_table_privilege('anon', 'public.media_tags', 'SELECT'), 'anon cannot read tags');

SET request.jwt.claims TO '{"sub": "bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb", "role": "authenticated"}';
SET LOCAL ROLE authenticated;
SELECT throws_ok($$ SELECT public.media_star(NULL, ARRAY['a0000000-0000-4000-8000-000000000001']::uuid[], true) $$,
  '42501', 'not_owner', 'a visitor cannot star');

RESET ROLE;
SET request.jwt.claims TO '{"sub": "aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa", "role": "authenticated"}';
SET LOCAL ROLE authenticated;
SELECT is(public.media_star(ARRAY['f0000000-0000-4000-8000-000000000001']::uuid[],
  ARRAY['a0000000-0000-4000-8000-000000000001']::uuid[], true), 2, 'the owner stars a folder and a file');
SELECT is((SELECT updated_at FROM public.media_assets WHERE id = 'a0000000-0000-4000-8000-000000000001'),
  '2026-01-01T00:00:00Z'::timestamptz,
  'a star leaves the file''s modified time alone');
SELECT is(public.media_star(NULL, ARRAY['a0000000-0000-4000-8000-000000000001']::uuid[], true), 0,
  'starring again changes nothing, so the first time is kept');
SELECT is(public.media_tag(ARRAY['a0000000-0000-4000-8000-000000000001', 'a0000000-0000-4000-8000-000000000002']::uuid[],
  ' Hero ', true), 2, 'a new tag goes on two files');
SELECT is(public.media_tag(ARRAY['a0000000-0000-4000-8000-000000000002']::uuid[], 'hero', true), 0,
  'the same name in another case is the same tag');
SELECT throws_ok($$ SELECT public.media_tag(ARRAY['a0000000-0000-4000-8000-000000000001']::uuid[], '  ', true) $$,
  '22023', 'bad_name', 'an empty tag is refused');
SELECT is(public.media_tag(ARRAY['a0000000-0000-4000-8000-000000000001', 'a0000000-0000-4000-8000-000000000002']::uuid[],
  'HERO', false), 2, 'the tag comes off both files');
SELECT is((SELECT count(*)::integer FROM public.media_tags), 0, 'a tag nothing carries is deleted');

SELECT * FROM finish();
ROLLBACK;
