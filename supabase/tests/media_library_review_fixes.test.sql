BEGIN;

SELECT plan(5);

\set owner_id 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa'

TRUNCATE public.media_assets, public.media_folders, public.media_audit_log CASCADE;
INSERT INTO private.owner (user_id) VALUES (:'owner_id'::uuid) ON CONFLICT (user_id) DO NOTHING;
INSERT INTO public.category (id, slug, label, sort, published)
VALUES ('cat-fix-test', 'fix-test', '{"en": "Fix"}'::jsonb, 97, true) ON CONFLICT (id) DO NOTHING;
INSERT INTO public.project (
  id, slug, title, headline, category_id, engine, started_on, highlights, tech, links, metrics, featured, published, sort
)
VALUES ('proj-fix-test', 'fix-test', 'Fix', '{"en": "H"}'::jsonb, 'cat-fix-test', 'unity', '2024-01',
  '[]'::jsonb, ARRAY[]::text[], '{}'::jsonb, '[]'::jsonb, false, true, 97);

INSERT INTO public.media_folders (id, name) VALUES ('f0000000-0000-4000-8000-000000000001', 'Shots');
INSERT INTO public.media_assets (id, folder_id, name, storage_path, mime_type, size_bytes, status) VALUES
  ('a0000000-0000-4000-8000-000000000001', 'f0000000-0000-4000-8000-000000000001', 'cover.png', 'k/used.png', 'image/png', 1, 'ready'),
  ('a0000000-0000-4000-8000-000000000002', NULL, 'cover.png', 'k/other.png', 'image/png', 1, 'ready'),
  ('a0000000-0000-4000-8000-000000000003', NULL, 'copy-me.png', 'k/copy-me.png', 'image/png', 1, 'ready');
-- Two files trashed one by one, as the Trash keeps them.
INSERT INTO public.media_assets (id, name, storage_path, status, deleted_at, trash_root) VALUES
  ('b0000000-0000-4000-8000-000000000001', 'r1.png', 'k/r1.png', 'ready', now(), 'b0000000-0000-4000-8000-000000000001'),
  ('b0000000-0000-4000-8000-000000000002', 'r2.png', 'k/r2.png', 'ready', now(), 'b0000000-0000-4000-8000-000000000002');
INSERT INTO public.project_media (id, project_id, slot, kind, path, alt, speed, sort)
VALUES ('pm-fix-test', 'proj-fix-test', 'cover', 'image',
  'https://x.supabase.co/storage/v1/object/public/media/k/used.png', '{"en": "C"}'::jsonb, 'auto', 1);

SET request.jwt.claims TO '{"sub": "aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa", "role": "authenticated"}';
SET LOCAL ROLE authenticated;

SELECT throws_ok($$ SELECT public.media_move(NULL, ARRAY['a0000000-0000-4000-8000-000000000002']::uuid[],
  'f0000000-0000-4000-8000-000000000001', 'replace') $$, '55006', 'in_use', 'Move with Replace refuses to trash a used file');
SELECT throws_ok($$ SELECT public.media_copy_begin(NULL, ARRAY['a0000000-0000-4000-8000-000000000002']::uuid[],
  'f0000000-0000-4000-8000-000000000001', 'replace') $$, '55006', 'in_use', 'Copy with Replace refuses too');
SELECT is(jsonb_array_length(public.media_copy_begin(NULL, ARRAY['a0000000-0000-4000-8000-000000000003']::uuid[], NULL, 'replace') -> 'copies'),
  1, 'Copy with Replace into the file''s own folder makes a copy');
SELECT ok((SELECT deleted_at IS NULL FROM public.media_assets WHERE id = 'a0000000-0000-4000-8000-000000000003'),
  'and leaves the original where it was, not in the Trash');

SELECT is(public.media_restore(ARRAY['b0000000-0000-4000-8000-000000000001', 'b0000000-0000-4000-8000-000000000002']::uuid[]),
  2, 'Restore counts every item it brings back');

SELECT * FROM finish();
ROLLBACK;
