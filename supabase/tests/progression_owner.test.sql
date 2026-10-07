BEGIN;

SELECT plan(7);

\set visitor_id 'cccccccc-cccc-cccc-cccc-cccccccccccc'
\set owner_id 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa'

INSERT INTO auth.users (
  instance_id, id, aud, role, email, encrypted_password, email_confirmed_at, created_at, updated_at
)
VALUES (
  '00000000-0000-0000-0000-000000000000', :'visitor_id'::uuid, 'authenticated', 'authenticated',
  'visitor@example.com', crypt('test', gen_salt('bf')), now(), now(), now()
)
ON CONFLICT (id) DO NOTHING;

INSERT INTO private.owner (user_id)
VALUES (:'owner_id'::uuid)
ON CONFLICT (user_id) DO NOTHING;

SET LOCAL ROLE service_role;
SELECT public.award_xp('project_opened', 'proj-a', :'visitor_id'::uuid);
SELECT public.award_xp('project_try', 'proj-a', :'visitor_id'::uuid);

SET LOCAL ROLE anon;
SELECT throws_ok(
  $$ SELECT public.owner_reset_player_xp('cccccccc-cccc-cccc-cccc-cccccccccccc') $$,
  '42501',
  NULL,
  'anon cannot reset XP'
);

SET request.jwt.claims TO '{"sub": "cccccccc-cccc-cccc-cccc-cccccccccccc", "role": "authenticated"}';
SET LOCAL ROLE authenticated;
SELECT throws_ok(
  $$ SELECT public.owner_reset_player_xp('cccccccc-cccc-cccc-cccc-cccccccccccc') $$,
  '42501',
  'not_owner',
  'visitor cannot reset XP'
);

SET request.jwt.claims TO '{"sub": "aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa", "role": "authenticated"}';
SET LOCAL ROLE authenticated;
SELECT results_eq(
  $$ SELECT projects_read, projects_tried, xp_total FROM public.visitor_player_stat
     WHERE user_id = 'cccccccc-cccc-cccc-cccc-cccccccccccc' $$,
  $$ VALUES (1, 1, 35) $$,
  'owner reads player stats'
);
SELECT results_eq(
  $$ SELECT count(*)::int FROM public.xp_award WHERE user_id = 'cccccccc-cccc-cccc-cccc-cccccccccccc' $$,
  ARRAY[2],
  'owner reads all XP awards'
);

SELECT lives_ok(
  $$ SELECT public.owner_reset_player_xp('cccccccc-cccc-cccc-cccc-cccccccccccc') $$,
  'owner resets XP'
);
SELECT results_eq(
  $$ SELECT xp_total, level FROM public.visitor_profile WHERE user_id = 'cccccccc-cccc-cccc-cccc-cccccccccccc' $$,
  $$ VALUES (0, 1) $$,
  'reset sets total 0 and level 1'
);
SELECT results_eq(
  $$ SELECT count(*)::int FROM public.xp_award WHERE user_id = 'cccccccc-cccc-cccc-cccc-cccccccccccc' $$,
  ARRAY[0],
  'reset deletes awards'
);

SELECT * FROM finish();
ROLLBACK;
