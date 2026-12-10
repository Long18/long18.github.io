-- Media Library stars and tags (D80, local only until the owner applies it remotely, D28).
-- One owner, so a star is a timestamp on the row, not a table of who starred what.
-- Tags are shared names; a tag no file carries any more is deleted with its last link.

ALTER TABLE public.media_assets ADD COLUMN starred_at timestamptz;
ALTER TABLE public.media_folders ADD COLUMN starred_at timestamptz;

-- A star is not a change to the item: leave updated_at (Modified, Recent) alone when only starred_at moves.
CREATE OR REPLACE FUNCTION public.set_media_row_updated_at()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = ''
AS $$
BEGIN
  IF to_jsonb(NEW) - 'starred_at' - 'updated_at' = to_jsonb(OLD) - 'starred_at' - 'updated_at' THEN
    NEW.updated_at = OLD.updated_at;
  ELSE
    NEW.updated_at = now();
  END IF;
  RETURN NEW;
END;
$$;

CREATE TABLE public.media_tags (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT media_tags_name_ok CHECK (char_length(name) BETWEEN 1 AND 40 AND name = btrim(name))
);

CREATE UNIQUE INDEX media_tags_unique_name ON public.media_tags (lower(name));

CREATE TABLE public.media_asset_tags (
  asset_id uuid NOT NULL REFERENCES public.media_assets (id) ON DELETE CASCADE,
  tag_id uuid NOT NULL REFERENCES public.media_tags (id) ON DELETE CASCADE,
  PRIMARY KEY (asset_id, tag_id)
);

CREATE INDEX media_asset_tags_tag ON public.media_asset_tags (tag_id);

ALTER TABLE public.media_tags ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.media_asset_tags ENABLE ROW LEVEL SECURITY;
CREATE POLICY media_tags_owner_select ON public.media_tags FOR SELECT TO authenticated USING (private.is_owner());
CREATE POLICY media_asset_tags_owner_select ON public.media_asset_tags FOR SELECT TO authenticated
  USING (private.is_owner());
REVOKE ALL ON public.media_tags, public.media_asset_tags FROM anon, authenticated;
GRANT SELECT ON public.media_tags, public.media_asset_tags TO authenticated;
GRANT ALL ON public.media_tags, public.media_asset_tags TO service_role;

-- Star or unstar files and folders. Returns how many rows changed.
CREATE OR REPLACE FUNCTION public.media_star(p_folder_ids uuid[], p_asset_ids uuid[], p_on boolean)
RETURNS integer
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  n integer;
  m integer;
BEGIN
  PERFORM private.media_owner_only();
  UPDATE public.media_folders SET starred_at = CASE WHEN p_on THEN now() END
  WHERE id = ANY (coalesce(p_folder_ids, '{}')) AND (starred_at IS NULL) = p_on;
  GET DIAGNOSTICS n = ROW_COUNT;
  UPDATE public.media_assets SET starred_at = CASE WHEN p_on THEN now() END
  WHERE id = ANY (coalesce(p_asset_ids, '{}')) AND (starred_at IS NULL) = p_on;
  GET DIAGNOSTICS m = ROW_COUNT;
  RETURN n + m;
END;
$$;

-- Put a tag on files (made when new; an existing name is matched without regard to case) or take it off.
-- bad_name (22023) for an empty name or one over 40 characters. Returns how many links changed.
CREATE OR REPLACE FUNCTION public.media_tag(p_asset_ids uuid[], p_name text, p_on boolean)
RETURNS integer
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_name text := btrim(coalesce(p_name, ''));
  v_tag uuid;
  n integer;
BEGIN
  PERFORM private.media_owner_only();
  IF char_length(v_name) NOT BETWEEN 1 AND 40 THEN
    RAISE EXCEPTION 'bad_name' USING ERRCODE = '22023';
  END IF;
  SELECT id INTO v_tag FROM public.media_tags WHERE lower(name) = lower(v_name);
  IF p_on THEN
    IF v_tag IS NULL THEN
      INSERT INTO public.media_tags (name) VALUES (v_name) RETURNING id INTO v_tag;
    END IF;
    INSERT INTO public.media_asset_tags (asset_id, tag_id)
    SELECT a.id, v_tag FROM public.media_assets AS a WHERE a.id = ANY (coalesce(p_asset_ids, '{}'))
    ON CONFLICT DO NOTHING;
    GET DIAGNOSTICS n = ROW_COUNT;
  ELSE
    DELETE FROM public.media_asset_tags WHERE tag_id = v_tag AND asset_id = ANY (coalesce(p_asset_ids, '{}'));
    GET DIAGNOSTICS n = ROW_COUNT;
    DELETE FROM public.media_tags AS t
    WHERE t.id = v_tag AND NOT EXISTS (SELECT 1 FROM public.media_asset_tags AS l WHERE l.tag_id = t.id);
  END IF;
  IF n > 0 THEN
    PERFORM private.media_audit(CASE WHEN p_on THEN 'tag' ELSE 'untag' END, 'tag', v_tag,
      jsonb_build_object('name', v_name, 'items', n));
  END IF;
  RETURN n;
END;
$$;

REVOKE ALL ON FUNCTION public.media_star(uuid[], uuid[], boolean), public.media_tag(uuid[], text, boolean)
  FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.media_star(uuid[], uuid[], boolean), public.media_tag(uuid[], text, boolean)
  TO authenticated;
