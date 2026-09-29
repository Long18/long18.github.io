-- Project page structure: sections, blocks, media (local only until owner applies remotely, D28)

CREATE TYPE public.project_block_kind AS ENUM (
  'text',
  'media',
  'gallery',
  'cards',
  'stats',
  'quote',
  'embed'
);

CREATE TYPE public.project_block_width AS ENUM ('full', 'narrow');

CREATE TYPE public.project_block_arrangement AS ENUM (
  'collage',
  'row',
  'columns',
  'carousel'
);

CREATE TYPE public.project_block_motion AS ENUM ('drift', 'none');

CREATE TYPE public.project_media_slot AS ENUM ('cover', 'hero', 'block');

CREATE TYPE public.project_media_kind AS ENUM (
  'image',
  'animation',
  'video',
  'embed'
);

CREATE TYPE public.project_media_playback AS ENUM ('loop', 'controls');

CREATE TYPE public.project_media_speed AS ENUM (
  'auto',
  'still',
  'slow',
  'medium',
  'fast',
  'counter'
);

CREATE TABLE public.project_section (
  id text PRIMARY KEY,
  project_id text NOT NULL REFERENCES public.project (id) ON DELETE CASCADE,
  slug text NOT NULL,
  title jsonb NOT NULL,
  sort integer NOT NULL,
  UNIQUE (project_id, slug)
);

CREATE TABLE public.project_block (
  id text PRIMARY KEY,
  section_id text NOT NULL REFERENCES public.project_section (id) ON DELETE CASCADE,
  kind public.project_block_kind NOT NULL,
  heading jsonb,
  body jsonb,
  items jsonb NOT NULL DEFAULT '[]'::jsonb,
  width public.project_block_width,
  arrangement public.project_block_arrangement,
  motion public.project_block_motion,
  sort integer NOT NULL
);

CREATE TABLE public.project_media (
  id text PRIMARY KEY,
  project_id text NOT NULL REFERENCES public.project (id) ON DELETE CASCADE,
  slot public.project_media_slot NOT NULL,
  block_id text REFERENCES public.project_block (id) ON DELETE CASCADE,
  kind public.project_media_kind NOT NULL,
  path text,
  url text,
  poster_path text,
  playback public.project_media_playback,
  alt jsonb,
  caption jsonb,
  width integer,
  height integer,
  speed public.project_media_speed NOT NULL DEFAULT 'auto',
  sort integer NOT NULL,
  CONSTRAINT project_media_path_or_url CHECK (
    (kind = 'embed' AND url IS NOT NULL AND path IS NULL)
    OR (kind <> 'embed' AND path IS NOT NULL AND url IS NULL)
  ),
  CONSTRAINT project_media_block_slot CHECK (
    (slot = 'block' AND block_id IS NOT NULL)
    OR (slot <> 'block' AND block_id IS NULL)
  )
);

ALTER TABLE public.project_section ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.project_block ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.project_media ENABLE ROW LEVEL SECURITY;

-- project_section
CREATE POLICY project_section_public_select ON public.project_section
  FOR SELECT TO anon, authenticated
  USING (
    EXISTS (
      SELECT 1
      FROM public.project AS p
      WHERE p.id = project_id AND p.published = true
    )
  );

CREATE POLICY project_section_owner_select ON public.project_section
  FOR SELECT TO authenticated
  USING (private.is_owner());

CREATE POLICY project_section_insert ON public.project_section
  FOR INSERT TO authenticated
  WITH CHECK (private.is_owner());

CREATE POLICY project_section_update ON public.project_section
  FOR UPDATE TO authenticated
  USING (private.is_owner())
  WITH CHECK (private.is_owner());

CREATE POLICY project_section_delete ON public.project_section
  FOR DELETE TO authenticated
  USING (private.is_owner());

-- project_block
CREATE POLICY project_block_public_select ON public.project_block
  FOR SELECT TO anon, authenticated
  USING (
    EXISTS (
      SELECT 1
      FROM public.project_section AS s
      JOIN public.project AS p ON p.id = s.project_id
      WHERE s.id = section_id AND p.published = true
    )
  );

CREATE POLICY project_block_owner_select ON public.project_block
  FOR SELECT TO authenticated
  USING (private.is_owner());

CREATE POLICY project_block_insert ON public.project_block
  FOR INSERT TO authenticated
  WITH CHECK (private.is_owner());

CREATE POLICY project_block_update ON public.project_block
  FOR UPDATE TO authenticated
  USING (private.is_owner())
  WITH CHECK (private.is_owner());

CREATE POLICY project_block_delete ON public.project_block
  FOR DELETE TO authenticated
  USING (private.is_owner());

-- project_media
CREATE POLICY project_media_public_select ON public.project_media
  FOR SELECT TO anon, authenticated
  USING (
    EXISTS (
      SELECT 1
      FROM public.project AS p
      WHERE p.id = project_id AND p.published = true
    )
  );

CREATE POLICY project_media_owner_select ON public.project_media
  FOR SELECT TO authenticated
  USING (private.is_owner());

CREATE POLICY project_media_insert ON public.project_media
  FOR INSERT TO authenticated
  WITH CHECK (private.is_owner());

CREATE POLICY project_media_update ON public.project_media
  FOR UPDATE TO authenticated
  USING (private.is_owner())
  WITH CHECK (private.is_owner());

CREATE POLICY project_media_delete ON public.project_media
  FOR DELETE TO authenticated
  USING (private.is_owner());

GRANT SELECT ON public.project_section TO anon, authenticated;
GRANT SELECT ON public.project_block TO anon, authenticated;
GRANT SELECT ON public.project_media TO anon, authenticated;

GRANT INSERT, UPDATE, DELETE ON public.project_section TO authenticated;
GRANT INSERT, UPDATE, DELETE ON public.project_block TO authenticated;
GRANT INSERT, UPDATE, DELETE ON public.project_media TO authenticated;