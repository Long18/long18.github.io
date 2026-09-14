BEGIN;

SELECT plan(24);

-- seed.sql may be loaded before tests; fixtures own this transaction and roll back
TRUNCATE public.stage_content, public.project, public.site_text, public.experience, public.education, public.skill, public.category, public.profile CASCADE;

-- fixture ids
\set owner_id 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa'
\set other_id 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb'

INSERT INTO private.owner (user_id)
VALUES (:'owner_id'::uuid);

INSERT INTO public.category (id, slug, label, sort, published)
VALUES
  ('cat-pub', 'game', '{"en": "Game"}'::jsonb, 1, true),
  ('cat-draft', 'draft', '{"en": "Draft"}'::jsonb, 2, false);

INSERT INTO public.project (
  id,
  slug,
  title,
  headline,
  category_id,
  engine,
  started_on,
  ended_on,
  team_size,
  team_note,
  role,
  summary,
  outcome,
  highlights,
  tech,
  links,
  metrics,
  featured,
  published,
  sort
)
VALUES
  (
    'proj-pub',
    'published-app',
    'Published App',
    '{"en": "Headline"}'::jsonb,
    'cat-pub',
    'unity',
    '2024-01',
    NULL,
    NULL,
    NULL,
    NULL,
    NULL,
    NULL,
    '[]'::jsonb,
    '{}'::text[],
    '{}'::jsonb,
    '{"downloads": {"mode": "live", "sources": []}}'::jsonb,
    false,
    true,
    1
  ),
  (
    'proj-draft',
    'draft-app',
    'Draft App',
    '{"en": "Hidden"}'::jsonb,
    'cat-draft',
    'unity',
    '2024-01',
    NULL,
    NULL,
    NULL,
    NULL,
    NULL,
    NULL,
    '[]'::jsonb,
    '{}'::text[],
    '{}'::jsonb,
    '{"downloads": {"mode": "live", "sources": []}}'::jsonb,
    false,
    false,
    2
  );

-- RLS enabled on every content table
SELECT ok(
  (SELECT relrowsecurity FROM pg_class WHERE oid = 'public.profile'::regclass),
  'RLS on profile'
);
SELECT ok(
  (SELECT relrowsecurity FROM pg_class WHERE oid = 'public.experience'::regclass),
  'RLS on experience'
);
SELECT ok(
  (SELECT relrowsecurity FROM pg_class WHERE oid = 'public.education'::regclass),
  'RLS on education'
);
SELECT ok(
  (SELECT relrowsecurity FROM pg_class WHERE oid = 'public.skill'::regclass),
  'RLS on skill'
);
SELECT ok(
  (SELECT relrowsecurity FROM pg_class WHERE oid = 'public.category'::regclass),
  'RLS on category'
);
SELECT ok(
  (SELECT relrowsecurity FROM pg_class WHERE oid = 'public.project'::regclass),
  'RLS on project'
);
SELECT ok(
  (SELECT relrowsecurity FROM pg_class WHERE oid = 'public.stage_content'::regclass),
  'RLS on stage_content'
);
SELECT ok(
  (SELECT relrowsecurity FROM pg_class WHERE oid = 'public.site_text'::regclass),
  'RLS on site_text'
);

-- anon reads only published category and project rows
SET LOCAL ROLE anon;
SELECT results_eq(
  $$ SELECT count(*)::int FROM public.category $$,
  ARRAY[1],
  'anon sees only published categories'
);
SELECT results_eq(
  $$ SELECT count(*)::int FROM public.project $$,
  ARRAY[1],
  'anon sees only published projects'
);
SELECT is(public.is_owner(), false, 'anon is_owner() is false');

-- signed-in non-owner cannot write
SET request.jwt.claims TO '{"sub": "bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb", "role": "authenticated"}';
SET LOCAL ROLE authenticated;

SELECT throws_ok(
  $$ INSERT INTO public.category (id, slug, label, sort, published)
     VALUES ('cat-x', 'x', '{"en": "X"}'::jsonb, 9, false) $$,
  '42501',
  NULL,
  'non-owner cannot insert category'
);
SELECT results_eq(
  $$ WITH updated AS (
       UPDATE public.category SET sort = 99 WHERE id = 'cat-pub' RETURNING id
     )
     SELECT count(*)::int FROM updated $$,
  ARRAY[0],
  'non-owner cannot update category'
);
SELECT results_eq(
  $$ WITH deleted AS (
       DELETE FROM public.category WHERE id = 'cat-pub' RETURNING id
     )
     SELECT count(*)::int FROM deleted $$,
  ARRAY[0],
  'non-owner cannot delete category'
);
SELECT is(public.is_owner(), false, 'non-owner is_owner() is false');

-- non-owner still sees only published rows
SELECT results_eq(
  $$ SELECT count(*)::int FROM public.category $$,
  ARRAY[1],
  'authenticated non-owner sees only published categories'
);

-- owner can write
SET request.jwt.claims TO '{"sub": "aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa", "role": "authenticated"}';
SET LOCAL ROLE authenticated;

SELECT is(public.is_owner(), true, 'owner is_owner() is true');

SELECT lives_ok(
  $$ INSERT INTO public.site_text (key, value)
     VALUES ('stage.1.title', '{"en": "Hello"}'::jsonb) $$,
  'owner can insert site_text'
);

SELECT lives_ok(
  $$ UPDATE public.category SET sort = 3 WHERE id = 'cat-draft' $$,
  'owner can update unpublished category'
);

SELECT results_eq(
  $$ SELECT count(*)::int FROM public.category $$,
  ARRAY[2],
  'owner sees all categories'
);

SELECT lives_ok(
  $$ DELETE FROM public.site_text WHERE key = 'stage.1.title' $$,
  'owner can delete site_text'
);

-- storage: public read; owner write; non-owner cannot write
SET LOCAL ROLE anon;
SELECT lives_ok(
  $$ SELECT 1 FROM storage.buckets WHERE id = 'media' $$,
  'anon can read media bucket metadata'
);

SET request.jwt.claims TO '{"sub": "bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb", "role": "authenticated"}';
SET LOCAL ROLE authenticated;
SELECT throws_ok(
  $$ INSERT INTO storage.objects (bucket_id, name, owner, metadata)
     VALUES ('media', 'nope.txt', 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', '{}'::jsonb) $$,
  '42501',
  NULL,
  'non-owner cannot upload to media'
);

SET request.jwt.claims TO '{"sub": "aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa", "role": "authenticated"}';
SET LOCAL ROLE authenticated;
SELECT lives_ok(
  $$ INSERT INTO storage.objects (bucket_id, name, owner, metadata)
     VALUES ('media', 'ok.txt', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', '{}'::jsonb) $$,
  'owner can upload to media'
);

SELECT * FROM finish();

ROLLBACK;