BEGIN;

SELECT plan(6);

\set owner_id 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa'
\set other_id 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb'
\set session_id 'cccccccc-cccc-cccc-cccc-cccccccccccc'

INSERT INTO private.owner (user_id)
VALUES (:'owner_id'::uuid)
ON CONFLICT DO NOTHING;

-- service role seed (bypasses RLS)
SET LOCAL ROLE service_role;
INSERT INTO public.user_tracking_sessions (
  id,
  visitor_id,
  landing_path,
  entry_link
)
VALUES (
  :'session_id'::uuid,
  'visitor-fixture',
  '/',
  '/'
);

INSERT INTO public.user_tracking_events (
  session_id,
  visitor_id,
  event_name,
  page_path
)
VALUES (
  :'session_id'::uuid,
  'visitor-fixture',
  'page_view',
  '/'
);

SELECT throws_ok(
  $$ INSERT INTO public.user_tracking_events (
       session_id, visitor_id, event_name, page_path
     ) VALUES (
       'cccccccc-cccc-cccc-cccc-cccccccccccc',
       'visitor-fixture',
       'evil_event',
       '/'
     ) $$,
  '23514',
  NULL,
  'CHECK rejects event names outside allowlist'
);

SET request.jwt.claims TO '{"sub": "bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb", "role": "authenticated"}';
SET LOCAL ROLE authenticated;

SELECT throws_ok(
  $$ INSERT INTO public.user_tracking_sessions (
       id, visitor_id, landing_path, entry_link
     ) VALUES (
       gen_random_uuid(),
       'v',
       '/',
       '/'
     ) $$,
  '42501',
  NULL,
  'authenticated non-owner cannot insert sessions'
);

SELECT is_empty(
  $$ SELECT * FROM public.user_tracking_events $$,
  'non-owner cannot read tracking events'
);

SET request.jwt.claims TO '{"sub": "aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa", "role": "authenticated"}';
SET LOCAL ROLE authenticated;

SELECT results_eq(
  $$ SELECT count(*)::int FROM public.user_tracking_events $$,
  ARRAY[1],
  'owner can read tracking events'
);

SELECT lives_ok(
  $$ SELECT public.owner_get_tracking_events('visitor-fixture', 10) $$,
  'owner rpc returns visitor events'
);

SET LOCAL ROLE service_role;
SELECT lives_ok(
  $$ SELECT public.tracking_purge_stale_sessions(90) $$,
  'purge function exists for retention'
);

SELECT * FROM finish();

ROLLBACK;