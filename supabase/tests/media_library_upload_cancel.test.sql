BEGIN;

SELECT plan(5);

\set owner_id 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa'

TRUNCATE public.media_assets, public.media_folders, public.media_audit_log CASCADE;
INSERT INTO private.owner (user_id) VALUES (:'owner_id'::uuid) ON CONFLICT (user_id) DO NOTHING;

INSERT INTO public.media_assets (id, name, storage_path, mime_type, size_bytes, status) VALUES
  ('11111111-1111-1111-1111-111111111111', 'ready.png', 'portfolio/assets/11111111-1111-1111-1111-111111111111/1.png',
    'image/png', 10, 'ready'),
  ('22222222-2222-2222-2222-222222222222', 'pending.png', 'portfolio/assets/22222222-2222-2222-2222-222222222222/1.png',
    'image/png', 10, 'pending');

SELECT ok(NOT has_function_privilege('anon', 'public.media_upload_cancel(uuid)', 'EXECUTE'), 'anon cannot cancel');

SET request.jwt.claims TO '{"sub": "bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb", "role": "authenticated"}';
SET LOCAL ROLE authenticated;
SELECT throws_ok($$ SELECT public.media_upload_cancel('22222222-2222-2222-2222-222222222222') $$, '42501', 'not_owner',
  'a visitor cannot cancel');

RESET ROLE;
SET request.jwt.claims TO '{"sub": "aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa", "role": "authenticated"}';
SET LOCAL ROLE authenticated;
SELECT lives_ok($$ SELECT public.media_upload_cancel('22222222-2222-2222-2222-222222222222') $$, 'the owner cancels');
SELECT lives_ok($$ SELECT public.media_upload_cancel('11111111-1111-1111-1111-111111111111') $$, 'a ready id is a no-op');

RESET ROLE;
SELECT results_eq($$ SELECT name FROM public.media_assets ORDER BY name $$, ARRAY['ready.png'],
  'only the pending row is gone, so its name is free again');

SELECT * FROM finish();
ROLLBACK;
