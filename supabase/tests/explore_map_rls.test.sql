BEGIN;

SELECT plan(14);

TRUNCATE public.explore_map_pins, public.explore_map, public.project, public.category CASCADE;

\set owner_id 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa'
\set other_id 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb'

INSERT INTO private.owner (user_id)
VALUES (:'owner_id'::uuid);

INSERT INTO public.category (id, slug, label, sort, published)
VALUES ('cat-pub', 'game', '{"en": "Game"}'::jsonb, 1, true);

INSERT INTO public.project (id, slug, title, headline, category_id, engine, started_on, published, featured, sort)
VALUES
  ('proj-pub', 'published-app', 'Published App', '{"en": "Headline"}'::jsonb, 'cat-pub', 'unity', '2024-01', true, false, 1),
  ('proj-draft', 'draft-app', 'Draft App', '{"en": "Hidden"}'::jsonb, 'cat-pub', 'unity', '2024-01', false, false, 2);

INSERT INTO public.explore_map (id, zones, roads, props, published)
VALUES ('main', '[]'::jsonb, '[]'::jsonb, '[]'::jsonb, true);

INSERT INTO public.explore_map_pins (project_id, u, v)
VALUES
  ('proj-pub', 0.4, 0.5),
  ('proj-draft', 0.6, 0.5);

SELECT ok(
  (SELECT relrowsecurity FROM pg_class WHERE oid = 'public.explore_map'::regclass),
  'RLS on explore_map'
);
SELECT ok(
  (SELECT relrowsecurity FROM pg_class WHERE oid = 'public.explore_map_pins'::regclass),
  'RLS on explore_map_pins'
);

SET LOCAL ROLE anon;
SELECT results_eq(
  $$ SELECT count(*)::int FROM public.explore_map $$,
  ARRAY[1],
  'anon sees published explore_map'
);
SELECT results_eq(
  $$ SELECT count(*)::int FROM public.explore_map_pins $$,
  ARRAY[1],
  'anon sees pins only for published projects when map is published'
);

SET request.jwt.claims TO '{"sub": "bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb", "role": "authenticated"}';
SET LOCAL ROLE authenticated;

SELECT throws_ok(
  $$ UPDATE public.explore_map SET published = false WHERE id = 'main' $$,
  '42501',
  NULL,
  'non-owner cannot update explore_map'
);
SELECT results_eq(
  $$ SELECT count(*)::int FROM public.explore_map_pins $$,
  ARRAY[1],
  'authenticated non-owner sees published project pins only'
);

SET request.jwt.claims TO '{"sub": "aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa", "role": "authenticated"}';
SET LOCAL ROLE authenticated;

SELECT results_eq(
  $$ SELECT count(*)::int FROM public.explore_map_pins $$,
  ARRAY[2],
  'owner sees all pins'
);

SELECT lives_ok(
  $$ UPDATE public.explore_map_pins SET u = 0.45 WHERE project_id = 'proj-pub' $$,
  'owner can update pin position'
);

UPDATE public.explore_map SET published = false WHERE id = 'main';

SET LOCAL ROLE anon;
SELECT results_eq(
  $$ SELECT count(*)::int FROM public.explore_map $$,
  ARRAY[0],
  'anon hides unpublished explore_map'
);
SELECT results_eq(
  $$ SELECT count(*)::int FROM public.explore_map_pins $$,
  ARRAY[0],
  'anon hides pins when map is unpublished'
);

SELECT * FROM finish();

ROLLBACK;