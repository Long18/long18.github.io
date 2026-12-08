BEGIN;

SELECT plan(6);

\set google_id 'dddddddd-dddd-dddd-dddd-dddddddddd01'
\set forged_id 'dddddddd-dddd-dddd-dddd-dddddddddd02'
\set owner_id 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa'

INSERT INTO auth.users (
  instance_id, id, aud, role, email, encrypted_password, email_confirmed_at, created_at, updated_at, raw_user_meta_data
)
VALUES
  ('00000000-0000-0000-0000-000000000000', :'google_id'::uuid, 'authenticated', 'authenticated',
   'google@example.com', crypt('test', gen_salt('bf')), now(), now(), now(),
   '{"full_name": "Ada Lovelace", "picture": "https://lh3.googleusercontent.com/a/x"}'),
  ('00000000-0000-0000-0000-000000000000', :'forged_id'::uuid, 'authenticated', 'authenticated',
   'forged@example.com', crypt('test', gen_salt('bf')), now(), now(), now(),
   '{"name": "Mallory", "avatar_url": "https://tracker.example/pixel.gif"}')
ON CONFLICT (id) DO NOTHING;

INSERT INTO private.owner (user_id)
VALUES (:'owner_id'::uuid)
ON CONFLICT (user_id) DO NOTHING;

SET LOCAL ROLE anon;
SELECT throws_ok(
  $$ SELECT * FROM public.owner_visitor_identities(ARRAY['dddddddd-dddd-dddd-dddd-dddddddddd01']::uuid[]) $$,
  '42501',
  NULL,
  'anon cannot read identities'
);

SET request.jwt.claims TO '{"sub": "dddddddd-dddd-dddd-dddd-dddddddddd02", "role": "authenticated"}';
SET LOCAL ROLE authenticated;
SELECT throws_ok(
  $$ SELECT * FROM public.owner_visitor_identities(ARRAY['dddddddd-dddd-dddd-dddd-dddddddddd01']::uuid[]) $$,
  '42501',
  'not_owner',
  'a visitor cannot read other identities'
);

SET request.jwt.claims TO '{"sub": "aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa", "role": "authenticated"}';
SET LOCAL ROLE authenticated;
SELECT results_eq(
  $$ SELECT display_name, avatar_url FROM public.owner_visitor_identities(ARRAY['dddddddd-dddd-dddd-dddd-dddddddddd01']::uuid[]) $$,
  $$ VALUES ('Ada Lovelace'::text, 'https://lh3.googleusercontent.com/a/x'::text) $$,
  'owner reads the provider name and picture'
);
SELECT is(
  (SELECT email FROM public.owner_visitor_identities(ARRAY['dddddddd-dddd-dddd-dddd-dddddddddd01']::uuid[])),
  'google@example.com',
  'owner reads the email'
);
SELECT results_eq(
  $$ SELECT display_name, avatar_url FROM public.owner_visitor_identities(ARRAY['dddddddd-dddd-dddd-dddd-dddddddddd02']::uuid[]) $$,
  $$ VALUES ('Mallory'::text, NULL::text) $$,
  'a picture from another host is dropped'
);
SELECT is(
  (SELECT count(*)::int FROM public.owner_visitor_identities(ARRAY[]::uuid[])),
  0,
  'no ids, no rows'
);

SELECT * FROM finish();
ROLLBACK;
