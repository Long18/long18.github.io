BEGIN;

SELECT plan(21);

\set visitor_id 'cccccccc-cccc-cccc-cccc-cccccccccccc'
\set other_id 'dddddddd-dddd-dddd-dddd-dddddddddddd'
\set owner_id 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa'

INSERT INTO auth.users (
  instance_id,
  id,
  aud,
  role,
  email,
  encrypted_password,
  email_confirmed_at,
  created_at,
  updated_at
)
VALUES
  (
    '00000000-0000-0000-0000-000000000000',
    :'visitor_id'::uuid,
    'authenticated',
    'authenticated',
    'visitor@example.com',
    crypt('test', gen_salt('bf')),
    now(),
    now(),
    now()
  ),
  (
    '00000000-0000-0000-0000-000000000000',
    :'other_id'::uuid,
    'authenticated',
    'authenticated',
    'other@example.com',
    crypt('test', gen_salt('bf')),
    now(),
    now(),
    now()
  )
ON CONFLICT (id) DO NOTHING;

INSERT INTO private.owner (user_id)
VALUES (:'owner_id'::uuid)
ON CONFLICT (user_id) DO NOTHING;

SELECT ok(
  (SELECT relrowsecurity FROM pg_class WHERE oid = 'public.visitor_profile'::regclass),
  'RLS on visitor_profile'
);
SELECT ok(
  (SELECT relrowsecurity FROM pg_class WHERE oid = 'public.xp_rule'::regclass),
  'RLS on xp_rule'
);
SELECT ok(
  (SELECT relrowsecurity FROM pg_class WHERE oid = 'public.xp_award'::regclass),
  'RLS on xp_award'
);

SET LOCAL ROLE anon;
SELECT results_eq(
  $$ SELECT count(*)::int FROM public.xp_rule $$,
  ARRAY[7],
  'anon sees enabled XP rules'
);
SELECT results_eq(
  $$ SELECT daily_xp_cap FROM public.game_setting WHERE id = 'default' $$,
  ARRAY[500],
  'anon reads daily cap'
);

SET request.jwt.claims TO '{"sub": "cccccccc-cccc-cccc-cccc-cccccccccccc", "role": "authenticated"}';
SET LOCAL ROLE authenticated;

SELECT results_eq(
  $$ WITH updated AS (
       UPDATE public.xp_rule SET xp = 99 WHERE key = 'gate_passed' RETURNING key
     )
     SELECT count(*)::int FROM updated $$,
  ARRAY[0],
  'visitor cannot edit XP rules'
);

SET LOCAL ROLE service_role;

SELECT is(
  (public.award_xp('gate_passed', '_', :'visitor_id'::uuid)->>'awarded')::boolean,
  true,
  'award_xp grants first gate award'
);

SELECT is(
  (public.award_xp('gate_passed', '_', :'visitor_id'::uuid)->>'reason'),
  'duplicate',
  'award_xp rejects duplicate rule and subject'
);

UPDATE public.game_setting SET daily_xp_cap = 12 WHERE id = 'default';

SELECT is(
  (public.award_xp('project_opened', 'proj-a', :'visitor_id'::uuid)->>'awarded')::boolean,
  true,
  'award under daily cap'
);

SELECT is(
  (public.award_xp('project_opened', 'proj-b', :'visitor_id'::uuid)->>'awarded')::boolean,
  false,
  'daily cap blocks further awards'
);

UPDATE public.game_setting SET daily_xp_cap = 500 WHERE id = 'default';

SELECT is(
  (public.award_xp('project_media_opened', 'proj-x:media-1', :'visitor_id'::uuid)->>'xp')::int,
  2,
  'per-item award grants rule xp'
);

SELECT is(
  (public.award_xp('project_media_opened', 'proj-x:media-2', :'visitor_id'::uuid)->>'awarded')::boolean,
  true,
  'second media item awards'
);

SELECT is(
  (public.award_xp('project_media_opened', 'proj-x:media-3', :'visitor_id'::uuid)->>'awarded')::boolean,
  true,
  'third media item awards'
);

SELECT is(
  (public.award_xp('project_media_opened', 'proj-x:media-4', :'visitor_id'::uuid)->>'awarded')::boolean,
  true,
  'fourth media item awards'
);

SELECT is(
  (public.award_xp('project_media_opened', 'proj-x:media-5', :'visitor_id'::uuid)->>'awarded')::boolean,
  true,
  'fifth media item awards'
);

SELECT is(
  (public.award_xp('project_media_opened', 'proj-x:media-6', :'visitor_id'::uuid)->>'awarded')::boolean,
  false,
  'per-project media cap blocks sixth item'
);

SET request.jwt.claims TO '{"sub": "cccccccc-cccc-cccc-cccc-cccccccccccc", "role": "authenticated"}';
SET LOCAL ROLE authenticated;

SELECT results_eq(
  $$ SELECT xp_total::int FROM public.visitor_profile WHERE user_id = 'cccccccc-cccc-cccc-cccc-cccccccccccc'::uuid $$,
  ARRAY[22],
  'visitor reads own profile total'
);

SET request.jwt.claims TO '{"sub": "dddddddd-dddd-dddd-dddd-dddddddddddd", "role": "authenticated"}';
SET LOCAL ROLE authenticated;

SELECT results_eq(
  $$ SELECT count(*)::int FROM public.xp_award WHERE user_id = 'cccccccc-cccc-cccc-cccc-cccccccccccc'::uuid $$,
  ARRAY[0],
  'other visitor cannot read awards'
);

SET request.jwt.claims TO '{"sub": "cccccccc-cccc-cccc-cccc-cccccccccccc", "role": "authenticated"}';
SET LOCAL ROLE authenticated;

SELECT lives_ok(
  $$ SELECT public.delete_my_account() $$,
  'visitor can delete account'
);

SELECT is_empty(
  $$ SELECT 1 FROM public.visitor_profile WHERE user_id = 'cccccccc-cccc-cccc-cccc-cccccccccccc'::uuid $$,
  'delete_my_account removes profile'
);

SELECT is_empty(
  $$ SELECT 1 FROM public.xp_award WHERE user_id = 'cccccccc-cccc-cccc-cccc-cccccccccccc'::uuid $$,
  'delete_my_account removes awards'
);

SELECT * FROM finish();

ROLLBACK;