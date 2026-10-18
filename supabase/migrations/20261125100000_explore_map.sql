-- Explore stage map: singleton layout, per-project pin positions (D28, local only until owner approves).

CREATE TABLE public.explore_map (
  id text PRIMARY KEY DEFAULT 'main',
  zones jsonb NOT NULL DEFAULT '[]'::jsonb,
  roads jsonb NOT NULL DEFAULT '[]'::jsonb,
  props jsonb NOT NULL DEFAULT '[]'::jsonb,
  model_path text,
  published boolean NOT NULL DEFAULT false,
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT explore_map_singleton CHECK (id = 'main')
);

CREATE TABLE public.explore_map_pins (
  project_id text PRIMARY KEY REFERENCES public.project (id) ON DELETE CASCADE,
  u real NOT NULL,
  v real NOT NULL,
  zone_id text,
  CONSTRAINT explore_map_pins_u_range CHECK (u >= 0 AND u <= 1),
  CONSTRAINT explore_map_pins_v_range CHECK (v >= 0 AND v <= 1)
);

ALTER TABLE public.explore_map ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.explore_map_pins ENABLE ROW LEVEL SECURITY;

-- API roles (RLS still applies), same as the content tables
GRANT SELECT ON public.explore_map TO anon, authenticated;
GRANT SELECT ON public.explore_map_pins TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.explore_map TO authenticated;
GRANT INSERT, UPDATE, DELETE ON public.explore_map_pins TO authenticated;

-- explore_map
CREATE POLICY explore_map_public_select ON public.explore_map
  FOR SELECT TO anon, authenticated
  USING (published = true);

CREATE POLICY explore_map_owner_select ON public.explore_map
  FOR SELECT TO authenticated
  USING (private.is_owner());

CREATE POLICY explore_map_insert ON public.explore_map
  FOR INSERT TO authenticated
  WITH CHECK (private.is_owner());

CREATE POLICY explore_map_update ON public.explore_map
  FOR UPDATE TO authenticated
  USING (private.is_owner())
  WITH CHECK (private.is_owner());

CREATE POLICY explore_map_delete ON public.explore_map
  FOR DELETE TO authenticated
  USING (private.is_owner());

-- explore_map_pins
CREATE POLICY explore_map_pins_public_select ON public.explore_map_pins
  FOR SELECT TO anon, authenticated
  USING (
    EXISTS (
      SELECT 1
      FROM public.project AS p
      WHERE p.id = explore_map_pins.project_id
        AND p.published = true
    )
    AND EXISTS (
      SELECT 1
      FROM public.explore_map AS m
      WHERE m.id = 'main'
        AND m.published = true
    )
  );

CREATE POLICY explore_map_pins_owner_select ON public.explore_map_pins
  FOR SELECT TO authenticated
  USING (private.is_owner());

CREATE POLICY explore_map_pins_insert ON public.explore_map_pins
  FOR INSERT TO authenticated
  WITH CHECK (private.is_owner());

CREATE POLICY explore_map_pins_update ON public.explore_map_pins
  FOR UPDATE TO authenticated
  USING (private.is_owner())
  WITH CHECK (private.is_owner());

CREATE POLICY explore_map_pins_delete ON public.explore_map_pins
  FOR DELETE TO authenticated
  USING (private.is_owner());