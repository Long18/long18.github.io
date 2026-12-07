-- Migration: Add play_count column to project table
-- Tracks how many times a project has been played/viewed in the Experience mode.

ALTER TABLE public.project
ADD COLUMN play_count integer NOT NULL DEFAULT 0;

-- Add comment for documentation
COMMENT ON COLUMN public.project.play_count IS 'Number of times this project has been played/viewed in Experience mode';

-- Function to atomically increment play_count
CREATE OR REPLACE FUNCTION public.increment_project_play_count(project_id text)
RETURNS void
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
AS $$
  UPDATE public.project
  SET play_count = play_count + 1
  WHERE id = project_id;
$$;

-- Grant execute to authenticated and anon (via service role for Edge Function)
GRANT EXECUTE ON FUNCTION public.increment_project_play_count(text) TO anon, authenticated, service_role;