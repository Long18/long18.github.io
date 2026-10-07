BEGIN;

SELECT plan(12);

\set owner_id 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa'
\set member_id 'dddddddd-dddd-dddd-dddd-dddddddddddd'
\set session_id 'eeeeeeee-eeee-eeee-eeee-eeeeeeeeeeee'

INSERT INTO auth.users (
  instance_id, id, aud, role, email, encrypted_password, email_confirmed_at, created_at, updated_at
)
VALUES (
  '00000000-0000-0000-0000-000000000000', :'member_id'::uuid, 'authenticated', 'authenticated',
  'member@example.com', crypt('test', gen_salt('bf')), now(), now(), now()
)
ON CONFLICT (id) DO NOTHING;

INSERT INTO private.owner (user_id)
VALUES (:'owner_id'::uuid)
ON CONFLICT (user_id) DO NOTHING;

-- isolate from local rows; rolled back with the transaction
DELETE FROM public.user_tracking_sessions;
DELETE FROM public.user_attributions;

INSERT INTO public.user_tracking_sessions (id, visitor_id, user_id, landing_path, entry_link, device_type, started_at)
VALUES (
  :'session_id'::uuid, 'visitor-insights', :'member_id'::uuid, '/',
  '/?utm_source=GitHub&utm_campaign=launch_v4', 'mobile', now() - interval '1 hour'
);

INSERT INTO public.user_tracking_events (session_id, visitor_id, event_name, page_path, occurred_at)
VALUES
  (:'session_id'::uuid, 'visitor-insights', 'page_view', '/', now() - interval '50 minutes'),
  (:'session_id'::uuid, 'visitor-insights', 'project_shared', '/projects/a', now() - interval '40 minutes');

SET request.jwt.claims TO '{"sub": "dddddddd-dddd-dddd-dddd-dddddddddddd", "role": "authenticated"}';
SET LOCAL ROLE authenticated;

SELECT throws_ok(
  $$ SELECT public.owner_insights_health() $$,
  '42501', NULL, 'non-owner cannot read tracking health'
);

SELECT throws_ok(
  $$ SELECT public.owner_delete_visitor_data('visitor-insights') $$,
  '42501', NULL, 'non-owner cannot delete visitor data'
);

SET request.jwt.claims TO '{"sub": "aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa", "role": "authenticated"}';

SELECT is(
  (public.owner_insights_traffic(now() - interval '1 day', now() + interval '1 day') ->> 'shares')::int,
  1,
  'traffic counts project_shared as shares'
);

SELECT is(
  public.owner_insights_traffic(now() - interval '1 day', now() + interval '1 day') -> 'by_source' -> 0 ->> 'key',
  'github',
  'source comes from the entry link utm, lower-cased'
);

SELECT is(
  (public.owner_insights_traffic(now() - interval '1 day', now() + interval '1 day', 'direct') ->> 'sessions')::int,
  0,
  'source filter narrows sessions'
);

SELECT is(
  (public.owner_insights_sessions(10) -> 0 ->> 'events')::int,
  2,
  'session list counts events'
);

SELECT is(
  jsonb_array_length(public.owner_insights_session_steps(:'session_id'::uuid)),
  2,
  'session steps list every event'
);

SELECT is(
  (public.owner_insights_health() ->> 'total_current')::int,
  2,
  'health counts the last 24 hours'
);

SELECT ok(
  (public.owner_insights_health() -> 'silent') ? 'contact_failed',
  'health lists allowlisted names that never fired'
);

SELECT public.owner_ignore_visitor(:'member_id'::uuid);
SELECT is(
  (public.owner_insights_sessions(10) -> 0 ->> 'ignored')::boolean,
  true,
  'ignore marks the visitor as not tracked'
);

SELECT public.owner_unignore_visitor(:'member_id'::uuid);
SELECT is(
  (public.owner_insights_sessions(10) -> 0 ->> 'ignored')::boolean,
  false,
  'unignore restores tracking'
);

SELECT public.owner_delete_visitor_data('visitor-insights');
SELECT is(
  jsonb_array_length(public.owner_insights_session_steps(:'session_id'::uuid)),
  0,
  'delete removes the visitor events'
);

SELECT * FROM finish();

ROLLBACK;
