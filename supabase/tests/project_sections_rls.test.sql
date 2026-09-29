BEGIN;

SELECT plan(10);

TRUNCATE public.project_media, public.project_block, public.project_section CASCADE;
TRUNCATE public.stage_content, public.project, public.category CASCADE;

\set owner_id 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa'

INSERT INTO private.owner (user_id)
VALUES (:'owner_id'::uuid);

INSERT INTO public.category (id, slug, label, sort, published)
VALUES ('cat-pub', 'game', '{"en": "Game"}'::jsonb, 1, true);

INSERT INTO public.project (
  id,
  slug,
  title,
  headline,
  category_id,
  engine,
  started_on,
  highlights,
  tech,
  links,
  metrics,
  featured,
  published,
  sort
)
VALUES (
  'proj-pub',
  'published-app',
  'Published App',
  '{"en": "Headline"}'::jsonb,
  'cat-pub',
  'unity',
  '2024-01',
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
  'cat-pub',
  'unity',
  '2024-01',
  '[]'::jsonb,
  '{}'::text[],
  '{}'::jsonb,
  '{"downloads": {"mode": "live", "sources": []}}'::jsonb,
  false,
  false,
  2
);

INSERT INTO public.project_section (id, project_id, slug, title, sort)
VALUES
  ('sec-pub', 'proj-pub', 'overview', '{"en": "Overview"}'::jsonb, 1),
  ('sec-draft', 'proj-draft', 'hidden', '{"en": "Hidden"}'::jsonb, 1);

INSERT INTO public.project_block (id, section_id, kind, items, sort)
VALUES
  ('blk-pub', 'sec-pub', 'text', '[]'::jsonb, 1),
  ('blk-draft', 'sec-draft', 'text', '[]'::jsonb, 1);

INSERT INTO public.project_media (
  id,
  project_id,
  slot,
  block_id,
  kind,
  path,
  alt,
  sort
)
VALUES
  (
    'med-pub-hero',
    'proj-pub',
    'hero',
    NULL,
    'image',
    'media/proj-pub/hero/test.webp',
    '{"en": "Hero"}'::jsonb,
    1
  ),
  (
    'med-draft-hero',
    'proj-draft',
    'hero',
    NULL,
    'image',
    'media/proj-draft/hero/test.webp',
    '{"en": "Hidden hero"}'::jsonb,
    1
  );

SELECT ok(
  (SELECT relrowsecurity FROM pg_class WHERE oid = 'public.project_section'::regclass),
  'RLS on project_section'
);
SELECT ok(
  (SELECT relrowsecurity FROM pg_class WHERE oid = 'public.project_block'::regclass),
  'RLS on project_block'
);
SELECT ok(
  (SELECT relrowsecurity FROM pg_class WHERE oid = 'public.project_media'::regclass),
  'RLS on project_media'
);

SET LOCAL ROLE anon;
SELECT results_eq(
  $$ SELECT count(*)::int FROM public.project_section $$,
  ARRAY[1],
  'anon sees sections for published projects only'
);
SELECT results_eq(
  $$ SELECT count(*)::int FROM public.project_block $$,
  ARRAY[1],
  'anon sees blocks for published projects only'
);
SELECT results_eq(
  $$ SELECT count(*)::int FROM public.project_media $$,
  ARRAY[1],
  'anon sees media for published projects only'
);

SET request.jwt.claims TO '{"sub": "bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb", "role": "authenticated"}';
SET LOCAL ROLE authenticated;

SELECT throws_ok(
  $$ INSERT INTO public.project_section (id, project_id, slug, title, sort)
     VALUES ('sec-x', 'proj-pub', 'x', '{"en": "X"}'::jsonb, 9) $$,
  '42501',
  NULL,
  'non-owner cannot insert project_section'
);

SET request.jwt.claims TO '{"sub": "aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa", "role": "authenticated"}';
SET LOCAL ROLE authenticated;

SELECT lives_ok(
  $$ INSERT INTO public.project_block (id, section_id, kind, items, sort)
     VALUES ('blk-new', 'sec-pub', 'text', '[]'::jsonb, 2) $$,
  'owner can insert project_block'
);

SELECT results_eq(
  $$ SELECT count(*)::int FROM public.project_section $$,
  ARRAY[2],
  'owner sees all project sections'
);

SELECT lives_ok(
  $$ DELETE FROM public.project_block WHERE id = 'blk-new' $$,
  'owner can delete project_block'
);

SELECT * FROM finish();

ROLLBACK;