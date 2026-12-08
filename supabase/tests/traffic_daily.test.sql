BEGIN;

SELECT plan(6);

\set owner_id 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa'
\set member_id 'dddddddd-dddd-dddd-dddd-dddddddddddd'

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

-- Two visits on 2026-12-01 in Ho Chi Minh City time (one bounced), none the next day.
INSERT INTO public.user_tracking_sessions (id, visitor_id, landing_path, entry_link, device_type, started_at, last_seen_at, country, city)
VALUES
  ('e1111111-1111-1111-1111-111111111111', 'v-a', '/', '/', 'desktop', '2026-12-01 02:00+00', '2026-12-01 02:10+00', 'Vietnam', 'Hanoi'),
  ('e2222222-2222-2222-2222-222222222222', 'v-b', '/', '/', 'mobile', '2026-12-01 03:00+00', '2026-12-01 03:00+00', 'Japan', NULL);

INSERT INTO public.user_tracking_events (session_id, visitor_id, event_name, page_path, occurred_at)
VALUES ('e1111111-1111-1111-1111-111111111111', 'v-a', 'page_view', '/', '2026-12-01 02:05+00');

SET request.jwt.claims TO '{"sub": "dddddddd-dddd-dddd-dddd-dddddddddddd", "role": "authenticated"}';
SET LOCAL ROLE authenticated;

SELECT throws_ok(
  $$ SELECT public.owner_insights_traffic_daily('2026-12-01', '2026-12-02') $$,
  '42501', NULL, 'non-owner cannot read daily traffic'
);

SET request.jwt.claims TO '{"sub": "aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa", "role": "authenticated"}';

SELECT is(
  jsonb_array_length(public.owner_insights_traffic_daily(
    '2026-11-30 17:00+00', '2026-12-02 17:00+00', NULL, NULL, NULL, 'Asia/Ho_Chi_Minh'
  ) -> 'days'),
  2,
  'every local day in the window is returned, the empty one included'
);

SELECT is(
  public.owner_insights_traffic_daily(
    '2026-11-30 17:00+00', '2026-12-02 17:00+00', NULL, NULL, NULL, 'Asia/Ho_Chi_Minh'
  ) -> 'days' -> 0,
  '{"day": "2026-12-01", "sessions": 2, "visitors": 2, "bounces": 1, "avg_duration_sec": 600}'::jsonb,
  'a day counts sessions, visitors, bounces and average length'
);

SELECT is(
  public.owner_insights_traffic_daily(
    '2026-11-30 17:00+00', '2026-12-02 17:00+00', NULL, NULL, NULL, 'Asia/Ho_Chi_Minh'
  ) -> 'by_city' -> 0 ->> 'key',
  'Hanoi, Vietnam',
  'cities carry their country'
);

SELECT is(
  public.owner_insights_traffic_daily('2026-12-01', '2026-12-02', NULL, NULL, NULL, 'Not/AZone') ->> 'time_zone',
  'UTC',
  'an unknown time zone falls back to UTC'
);

SELECT throws_ok(
  $$ SELECT public.owner_insights_traffic_daily('2026-12-02', '2026-12-01') $$,
  '22023', NULL, 'a window that ends before it starts is refused'
);

SELECT * FROM finish();
ROLLBACK;
