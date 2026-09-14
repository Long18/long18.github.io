-- Migration 0001: content tables, owner guard, RLS, media bucket

CREATE TYPE public.skill_group AS ENUM (
  'language',
  'engine',
  'tool',
  'principle',
  'soft'
);

CREATE TABLE public.profile (
  id text PRIMARY KEY,
  display_name text NOT NULL,
  full_name text NOT NULL,
  role jsonb NOT NULL,
  location jsonb NOT NULL,
  statement jsonb NOT NULL,
  email text NOT NULL,
  links jsonb NOT NULL DEFAULT '[]'::jsonb,
  avatar_path text,
  resume_path text,
  resume_url text
);

CREATE TABLE public.experience (
  id text PRIMARY KEY,
  company text NOT NULL,
  role jsonb NOT NULL,
  started_on text NOT NULL,
  ended_on text,
  summary jsonb,
  highlights jsonb NOT NULL DEFAULT '[]'::jsonb,
  tech text[] NOT NULL DEFAULT '{}'::text[],
  sort integer NOT NULL
);

CREATE TABLE public.education (
  id text PRIMARY KEY,
  school text NOT NULL,
  degree jsonb NOT NULL,
  started_on text NOT NULL,
  ended_on text,
  note jsonb
);

CREATE TABLE public.skill (
  id text PRIMARY KEY,
  name text NOT NULL,
  "group" public.skill_group NOT NULL,
  icon text,
  icon_path text,
  mark varchar(3),
  featured boolean NOT NULL,
  sort integer NOT NULL,
  CONSTRAINT skill_mark_length CHECK (mark IS NULL OR char_length(mark) <= 3)
);

CREATE TABLE public.category (
  id text PRIMARY KEY,
  slug text NOT NULL UNIQUE,
  label jsonb NOT NULL,
  sort integer NOT NULL,
  published boolean NOT NULL
);

CREATE TABLE public.project (
  id text PRIMARY KEY,
  slug text NOT NULL UNIQUE,
  title text NOT NULL,
  headline jsonb NOT NULL,
  category_id text NOT NULL REFERENCES public.category (id),
  engine text NOT NULL,
  started_on text NOT NULL,
  ended_on text,
  team_size integer,
  team_note jsonb,
  role jsonb,
  summary jsonb,
  outcome jsonb,
  highlights jsonb NOT NULL DEFAULT '[]'::jsonb,
  tech text[] NOT NULL DEFAULT '{}'::text[],
  links jsonb NOT NULL DEFAULT '{}'::jsonb,
  metrics jsonb NOT NULL DEFAULT '{"downloads":{"mode":"live","sources":[]}}'::jsonb,
  featured boolean NOT NULL,
  published boolean NOT NULL,
  sort integer NOT NULL
);

CREATE TABLE public.stage_content (
  stage_id text NOT NULL,
  slot text NOT NULL,
  ref_table text NOT NULL,
  ref_id text NOT NULL,
  sort integer NOT NULL,
  PRIMARY KEY (stage_id, slot, ref_table, ref_id)
);

CREATE TABLE public.site_text (
  key text PRIMARY KEY,
  value jsonb NOT NULL
);

-- Owner allow-list (not exposed via PostgREST; schema omitted from config api.schemas)
CREATE SCHEMA private;
REVOKE ALL ON SCHEMA private FROM PUBLIC;
GRANT USAGE ON SCHEMA private TO postgres, service_role;

CREATE TABLE private.owner (
  user_id uuid PRIMARY KEY
);

CREATE OR REPLACE FUNCTION private.is_owner()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = private, public, auth
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM private.owner AS o
    WHERE o.user_id = auth.uid()
  );
$$;

REVOKE ALL ON FUNCTION private.is_owner() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION private.is_owner() TO postgres, service_role, anon, authenticated;

REVOKE ALL ON TABLE private.owner FROM PUBLIC;
GRANT USAGE ON SCHEMA private TO anon, authenticated;

CREATE OR REPLACE FUNCTION public.is_owner()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = private, public, auth
AS $$
  SELECT private.is_owner();
$$;

GRANT EXECUTE ON FUNCTION public.is_owner() TO anon, authenticated;

-- Row-level security
ALTER TABLE public.profile ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.experience ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.education ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.skill ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.category ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.project ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.stage_content ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.site_text ENABLE ROW LEVEL SECURITY;

-- profile
CREATE POLICY profile_select ON public.profile
  FOR SELECT TO anon, authenticated
  USING (true);

CREATE POLICY profile_insert ON public.profile
  FOR INSERT TO authenticated
  WITH CHECK (private.is_owner());

CREATE POLICY profile_update ON public.profile
  FOR UPDATE TO authenticated
  USING (private.is_owner())
  WITH CHECK (private.is_owner());

CREATE POLICY profile_delete ON public.profile
  FOR DELETE TO authenticated
  USING (private.is_owner());

-- experience
CREATE POLICY experience_select ON public.experience
  FOR SELECT TO anon, authenticated
  USING (true);

CREATE POLICY experience_insert ON public.experience
  FOR INSERT TO authenticated
  WITH CHECK (private.is_owner());

CREATE POLICY experience_update ON public.experience
  FOR UPDATE TO authenticated
  USING (private.is_owner())
  WITH CHECK (private.is_owner());

CREATE POLICY experience_delete ON public.experience
  FOR DELETE TO authenticated
  USING (private.is_owner());

-- education
CREATE POLICY education_select ON public.education
  FOR SELECT TO anon, authenticated
  USING (true);

CREATE POLICY education_insert ON public.education
  FOR INSERT TO authenticated
  WITH CHECK (private.is_owner());

CREATE POLICY education_update ON public.education
  FOR UPDATE TO authenticated
  USING (private.is_owner())
  WITH CHECK (private.is_owner());

CREATE POLICY education_delete ON public.education
  FOR DELETE TO authenticated
  USING (private.is_owner());

-- skill
CREATE POLICY skill_select ON public.skill
  FOR SELECT TO anon, authenticated
  USING (true);

CREATE POLICY skill_insert ON public.skill
  FOR INSERT TO authenticated
  WITH CHECK (private.is_owner());

CREATE POLICY skill_update ON public.skill
  FOR UPDATE TO authenticated
  USING (private.is_owner())
  WITH CHECK (private.is_owner());

CREATE POLICY skill_delete ON public.skill
  FOR DELETE TO authenticated
  USING (private.is_owner());

-- category
CREATE POLICY category_public_select ON public.category
  FOR SELECT TO anon, authenticated
  USING (published = true);

CREATE POLICY category_owner_select ON public.category
  FOR SELECT TO authenticated
  USING (private.is_owner());

CREATE POLICY category_insert ON public.category
  FOR INSERT TO authenticated
  WITH CHECK (private.is_owner());

CREATE POLICY category_update ON public.category
  FOR UPDATE TO authenticated
  USING (private.is_owner())
  WITH CHECK (private.is_owner());

CREATE POLICY category_delete ON public.category
  FOR DELETE TO authenticated
  USING (private.is_owner());

-- project
CREATE POLICY project_public_select ON public.project
  FOR SELECT TO anon, authenticated
  USING (published = true);

CREATE POLICY project_owner_select ON public.project
  FOR SELECT TO authenticated
  USING (private.is_owner());

CREATE POLICY project_insert ON public.project
  FOR INSERT TO authenticated
  WITH CHECK (private.is_owner());

CREATE POLICY project_update ON public.project
  FOR UPDATE TO authenticated
  USING (private.is_owner())
  WITH CHECK (private.is_owner());

CREATE POLICY project_delete ON public.project
  FOR DELETE TO authenticated
  USING (private.is_owner());

-- stage_content
CREATE POLICY stage_content_select ON public.stage_content
  FOR SELECT TO anon, authenticated
  USING (true);

CREATE POLICY stage_content_insert ON public.stage_content
  FOR INSERT TO authenticated
  WITH CHECK (private.is_owner());

CREATE POLICY stage_content_update ON public.stage_content
  FOR UPDATE TO authenticated
  USING (private.is_owner())
  WITH CHECK (private.is_owner());

CREATE POLICY stage_content_delete ON public.stage_content
  FOR DELETE TO authenticated
  USING (private.is_owner());

-- site_text
CREATE POLICY site_text_select ON public.site_text
  FOR SELECT TO anon, authenticated
  USING (true);

CREATE POLICY site_text_insert ON public.site_text
  FOR INSERT TO authenticated
  WITH CHECK (private.is_owner());

CREATE POLICY site_text_update ON public.site_text
  FOR UPDATE TO authenticated
  USING (private.is_owner())
  WITH CHECK (private.is_owner());

CREATE POLICY site_text_delete ON public.site_text
  FOR DELETE TO authenticated
  USING (private.is_owner());

-- Storage: media bucket (public read, owner writes)
INSERT INTO storage.buckets (id, name, public)
VALUES ('media', 'media', true);

CREATE POLICY media_public_read ON storage.objects
  FOR SELECT TO anon, authenticated
  USING (bucket_id = 'media');

CREATE POLICY media_owner_insert ON storage.objects
  FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'media' AND private.is_owner());

CREATE POLICY media_owner_update ON storage.objects
  FOR UPDATE TO authenticated
  USING (bucket_id = 'media' AND private.is_owner())
  WITH CHECK (bucket_id = 'media' AND private.is_owner());

CREATE POLICY media_owner_delete ON storage.objects
  FOR DELETE TO authenticated
  USING (bucket_id = 'media' AND private.is_owner());

-- API roles (RLS still applies)
GRANT USAGE ON SCHEMA public TO anon, authenticated;

GRANT SELECT ON public.profile TO anon, authenticated;
GRANT SELECT ON public.experience TO anon, authenticated;
GRANT SELECT ON public.education TO anon, authenticated;
GRANT SELECT ON public.skill TO anon, authenticated;
GRANT SELECT ON public.category TO anon, authenticated;
GRANT SELECT ON public.project TO anon, authenticated;
GRANT SELECT ON public.stage_content TO anon, authenticated;
GRANT SELECT ON public.site_text TO anon, authenticated;

GRANT INSERT, UPDATE, DELETE ON public.profile TO authenticated;
GRANT INSERT, UPDATE, DELETE ON public.experience TO authenticated;
GRANT INSERT, UPDATE, DELETE ON public.education TO authenticated;
GRANT INSERT, UPDATE, DELETE ON public.skill TO authenticated;
GRANT INSERT, UPDATE, DELETE ON public.category TO authenticated;
GRANT INSERT, UPDATE, DELETE ON public.project TO authenticated;
GRANT INSERT, UPDATE, DELETE ON public.stage_content TO authenticated;
GRANT INSERT, UPDATE, DELETE ON public.site_text TO authenticated;