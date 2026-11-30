BEGIN;

SELECT plan(7);

-- seed.sql may be loaded before tests; fixtures own this transaction and roll back
TRUNCATE public.profile CASCADE;

\set owner_id 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa'

INSERT INTO private.owner (user_id)
VALUES (:'owner_id'::uuid);

INSERT INTO public.profile (id, display_name, full_name, role, location, statement, email, phone, birthday)
VALUES ('profile-1', 'William', 'Full Name', '{"en": "Role"}'::jsonb, '{"en": "City"}'::jsonb,
  '{"en": "Statement"}'::jsonb, 'owner@example.com', '+84 900 000 000', '2000-06-18');

SELECT col_is_null('public', 'profile', 'phone', 'phone is nullable');
SELECT col_type_is('public', 'profile', 'birthday', 'date', 'birthday is a date');

-- anon reads both fields
SET LOCAL ROLE anon;
SELECT results_eq(
  $$ SELECT phone, birthday::text FROM public.profile $$,
  $$ VALUES ('+84 900 000 000'::text, '2000-06-18'::text) $$,
  'anon reads phone and birthday'
);

-- signed-in non-owner cannot change them
SET request.jwt.claims TO '{"sub": "bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb", "role": "authenticated"}';
SET LOCAL ROLE authenticated;
SELECT results_eq(
  $$ WITH updated AS (
       UPDATE public.profile SET phone = '+1 555' WHERE id = 'profile-1' RETURNING id
     )
     SELECT count(*)::int FROM updated $$,
  ARRAY[0],
  'non-owner cannot update phone'
);

-- owner can clear them
SET request.jwt.claims TO '{"sub": "aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa", "role": "authenticated"}';
SET LOCAL ROLE authenticated;
SELECT lives_ok(
  $$ UPDATE public.profile SET phone = NULL, birthday = NULL WHERE id = 'profile-1' $$,
  'owner can clear phone and birthday'
);
SELECT results_eq(
  $$ SELECT count(*)::int FROM public.profile WHERE phone IS NULL AND birthday IS NULL $$,
  ARRAY[1],
  'cleared fields read back as null'
);
SELECT throws_ok(
  $$ UPDATE public.profile SET birthday = 'not a date' WHERE id = 'profile-1' $$,
  '22007',
  NULL,
  'birthday rejects text that is not a date'
);

SELECT * FROM finish();

ROLLBACK;
