-- The owner sees who a signed-in visitor is: their email, and the name and picture Google or GitHub shared at
-- sign-in (D71). An email-link account has the email only.
-- Read from auth.users at query time, so it covers accounts with no visitor_profile row yet and stays current.
-- Pictures only from the providers' image hosts: a visitor can rewrite their own user metadata, and any other URL
-- would make the owner's browser fetch it (same rule as src/visitor/visitor-identity.ts).

CREATE OR REPLACE FUNCTION public.owner_visitor_identities(p_user_ids uuid[])
RETURNS TABLE (user_id uuid, email text, display_name text, avatar_url text)
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  IF NOT private.is_owner() THEN
    RAISE EXCEPTION 'not_owner' USING ERRCODE = '42501';
  END IF;

  RETURN QUERY
  SELECT
    u.id,
    u.email::text,
    left(coalesce(
      nullif(btrim(u.raw_user_meta_data ->> 'full_name'), ''),
      nullif(btrim(u.raw_user_meta_data ->> 'name'), ''),
      nullif(btrim(u.raw_user_meta_data ->> 'user_name'), '')
    ), 80),
    CASE
      WHEN a.url ~* '^https://([a-z0-9-]+\.)*(googleusercontent|githubusercontent)\.com/' THEN a.url
    END
  FROM auth.users AS u
  CROSS JOIN LATERAL (
    SELECT coalesce(
      nullif(btrim(u.raw_user_meta_data ->> 'avatar_url'), ''),
      nullif(btrim(u.raw_user_meta_data ->> 'picture'), '')
    ) AS url
  ) AS a
  WHERE u.id = ANY (p_user_ids);
END;
$$;

REVOKE ALL ON FUNCTION public.owner_visitor_identities(uuid[]) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.owner_visitor_identities(uuid[]) TO authenticated;
