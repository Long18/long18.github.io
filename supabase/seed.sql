-- Local fixture only (db reset / pgTAP). Production content lives in hosted Supabase.
-- Do not re-apply this file to remote. Do not dump portfolio rows back into git.
BEGIN;

INSERT INTO public.profile (
  id, display_name, full_name, role, location, statement, email, phone, birthday, links, avatar_path, resume_path, resume_url
) VALUES (
  'profile-1',
  'Local Dev',
  'Local Developer',
  '{"en": "Game Developer", "vi": "Game Developer"}'::jsonb,
  '{"en": "Localhost", "vi": "Localhost"}'::jsonb,
  '{"en": "Fixture profile for local Supabase.", "vi": "Profile fixture cho Supabase local."}'::jsonb,
  'dev@example.com',
  NULL,
  NULL,
  '[{"label": "GitHub", "url": "https://github.com/example"}]'::jsonb,
  NULL,
  NULL,
  NULL
);

INSERT INTO public.category (id, slug, label, sort, published) VALUES
  ('cat-web', 'web', '{"en": "Web", "vi": "Web"}'::jsonb, 2, true),
  ('cat-draft', 'draft', '{"en": "Draft", "vi": "Nháp"}'::jsonb, 1, false);

INSERT INTO public.experience (
  id, company, role, started_on, ended_on, summary, highlights, tech, sort
) VALUES (
  'exp-fixture',
  'Fixture Co',
  '{"en": "Engineer"}'::jsonb,
  '2020-01',
  NULL,
  '{"en": ""}'::jsonb,
  '[]'::jsonb,
  ARRAY[]::text[],
  1
);

INSERT INTO public.skill (id, name, "group", icon, icon_path, mark, featured, sort) VALUES
  ('skill-ts', 'TypeScript', 'language', 'typescript', NULL, 'TS', true, 2),
  ('skill-react', 'React', 'engine', 'react', NULL, NULL, false, 1);

INSERT INTO public.project (
  id, slug, title, headline, category_id, engine, started_on, ended_on, team_size, team_note,
  role, summary, outcome, highlights, tech, links, metrics, featured, published, sort
) VALUES
  (
    'proj-live',
    'live-app',
    'Live App',
    '{"en": "English copy", "vi": "Bản tiếng Việt"}'::jsonb,
    'cat-web',
    'React',
    '2024-01',
    NULL,
    1,
    '{"en": ""}'::jsonb,
    '{"en": ""}'::jsonb,
    '{"en": ""}'::jsonb,
    '{"en": ""}'::jsonb,
    '[]'::jsonb,
    ARRAY['TypeScript']::text[],
    '{"store": null, "appStore": null, "site": null, "source": null, "video": null, "play": null}'::jsonb,
    '{"downloads": {"mode": "live", "sources": []}}'::jsonb,
    true,
    true,
    2
  ),
  (
    'proj-hidden',
    'hidden',
    'Hidden',
    '{"en": "Hidden headline"}'::jsonb,
    'cat-web',
    'Unity',
    '2023-01',
    NULL,
    NULL,
    '{"en": ""}'::jsonb,
    '{"en": ""}'::jsonb,
    '{"en": ""}'::jsonb,
    '{"en": ""}'::jsonb,
    '[]'::jsonb,
    ARRAY[]::text[],
    '{"store": null, "appStore": null, "site": null, "source": null, "video": null, "play": null}'::jsonb,
    '{"downloads": {"mode": "live", "sources": []}}'::jsonb,
    false,
    false,
    1
  );

INSERT INTO public.project_section (id, project_id, slug, title, sort) VALUES
  ('sec-proj-live-overview', 'proj-live', 'overview', '{"en": "English copy", "vi": "Bản tiếng Việt"}'::jsonb, 1);

INSERT INTO public.project_block (
  id, section_id, kind, heading, body, items, width, arrangement, motion, sort
) VALUES (
  'blk-proj-live-intro',
  'sec-proj-live-overview',
  'text',
  '{"en": ""}'::jsonb,
  '{"en": "English only"}'::jsonb,
  '[]'::jsonb,
  NULL,
  NULL,
  NULL,
  1
);

INSERT INTO public.stage_content (stage_id, slot, ref_table, ref_id, sort) VALUES
  ('shipped', 'featured', 'project', 'proj-live', 1),
  ('stack', 'coins', 'skill', 'skill-ts', 1),
  ('timeline', 'entries', 'experience', 'exp-fixture', 1);

INSERT INTO public.site_text (key, value) VALUES
  ('gate.hold', '{"en": "Hold"}'::jsonb),
  ('stage.press-start.headline', '{"en": "Local", "vi": "Local"}'::jsonb),
  ('stage.press-start.subtitle', '{"en": "Fixture", "vi": "Fixture"}'::jsonb);

INSERT INTO public.explore_map (id, zones, roads, props, model_path, published, updated_at)
VALUES (
  'main',
  '[
    {"id": "meadow", "label": {"en": "Meadow", "vi": "Đồng cỏ"}, "color": "#e8f4e0", "polygon": [[0.08, 0.08], [0.52, 0.08], [0.52, 0.48], [0.08, 0.48]]},
    {"id": "village", "label": {"en": "Village", "vi": "Làng"}, "color": "#f5e6c8", "polygon": [[0.56, 0.08], [0.92, 0.08], [0.92, 0.52], [0.56, 0.52]]},
    {"id": "lake", "label": {"en": "Lake", "vi": "Hồ"}, "color": "#c8e0f5", "polygon": [[0.08, 0.56], [0.48, 0.56], [0.48, 0.92], [0.08, 0.92]]},
    {"id": "hills", "label": {"en": "Hills", "vi": "Đồi"}, "color": "#ddd8c8", "polygon": [[0.56, 0.56], [0.92, 0.56], [0.92, 0.92], [0.56, 0.92]]}
  ]'::jsonb,
  '[[[0.12, 0.5], [0.5, 0.5], [0.88, 0.5]], [[0.5, 0.12], [0.5, 0.88]]]'::jsonb,
  '[
    {"kind": "tree", "u": 0.2, "v": 0.22, "scale": 1},
    {"kind": "house", "u": 0.72, "v": 0.28, "scale": 1},
    {"kind": "water", "u": 0.25, "v": 0.72, "scale": 1}
  ]'::jsonb,
  NULL,
  true,
  now()
);

INSERT INTO public.explore_map_pins (project_id, u, v, zone_id)
SELECT
  p.id,
  GREATEST(
    0.12::real,
    LEAST(
      0.88::real,
      (0.5 + 0.35 * cos((row_number() OVER (ORDER BY p.sort, p.id))::double precision * 2.399963229728653))::real
    )
  ),
  GREATEST(
    0.12::real,
    LEAST(
      0.88::real,
      (0.5 + 0.35 * sin((row_number() OVER (ORDER BY p.sort, p.id))::double precision * 2.399963229728653))::real
    )
  ),
  NULL::text
FROM public.project AS p;

COMMIT;
