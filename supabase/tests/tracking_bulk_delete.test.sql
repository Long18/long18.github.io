BEGIN;

SELECT plan(7);

\set owner_id 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa'
\set member_id 'dddddddd-dddd-dddd-dddd-dddddddddddd'

INSERT INTO auth.users (instance_id, id, aud, role, email, encrypted_password, email_confirmed_at, created_at, updated_at)
VALUES ('00000000-0000-0000-0000-000000000000', :'member_id'::uuid, 'authenticated', 'authenticated',
  'member-bulk@example.com', crypt('test', gen_salt('bf')), now(), now(), now())
ON CONFLICT (id) DO NOTHING;
INSERT INTO private.owner (user_id) VALUES (:'owner_id'::uuid) ON CONFLICT (user_id) DO NOTHING;

-- isolate from local rows; rolled back with the transaction
DELETE FROM public.user_tracking_sessions WHERE true;
DELETE FROM public.user_attributions WHERE true;

INSERT INTO public.user_tracking_sessions (id, visitor_id, landing_path)
VALUES
  ('e1000000-0000-4000-8000-000000000001', 'v-a', '/'),
  ('e1000000-0000-4000-8000-000000000002', 'v-b', '/'),
  ('e1000000-0000-4000-8000-000000000003', 'v-c', '/');
INSERT INTO public.user_tracking_events (session_id, visitor_id, event_name, page_path)
VALUES
  ('e1000000-0000-4000-8000-000000000001', 'v-a', 'page_view', '/'),
  ('e1000000-0000-4000-8000-000000000002', 'v-b', 'page_view', '/'),
  ('e1000000-0000-4000-8000-000000000003', 'v-c', 'page_view', '/');

SET request.jwt.claims TO '{"sub": "dddddddd-dddd-dddd-dddd-dddddddddddd", "role": "authenticated"}';
SET LOCAL ROLE authenticated;
SELECT throws_ok(
  $$ SELECT public.owner_delete_tracking(ARRAY['v-a'], true) $$, '42501', 'not_owner', 'a visitor cannot delete visits'
);

SET request.jwt.claims TO '{"sub": "aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa", "role": "authenticated"}';
SELECT is(public.owner_delete_tracking(ARRAY['v-a', 'v-b']), 2, 'deletes the chosen visitors'' sessions');
SELECT results_eq(
  $$ SELECT visitor_id FROM public.user_tracking_events $$,
  $$ VALUES ('v-c') $$,
  'their events go too; other visitors stay'
);
SELECT is(public.owner_delete_tracking(NULL), 0, 'no visitors and no all deletes nothing');
SELECT is(public.owner_delete_tracking(NULL, true), 1, 'all deletes every session');
SELECT is((SELECT count(*)::int FROM public.user_tracking_events), 0, 'all deletes every event');

SELECT results_eq(
  $$ SELECT table_name, (old_data ->> 'sessions')::int, record_key ->> 'all' FROM public.audit_log
     WHERE table_name = 'tracking' AND created_at = now() ORDER BY id $$,
  $$ VALUES ('tracking', 2, 'false'), ('tracking', 1, 'true') $$,
  'each delete leaves one audit note'
);

SELECT * FROM finish();
ROLLBACK;
