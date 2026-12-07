-- Fix: Add locale column to private.insights_sessions function
DROP FUNCTION IF EXISTS private.insights_sessions(timestamp with time zone, timestamp with time zone);

CREATE OR REPLACE FUNCTION private.insights_sessions(p_from timestamp with time zone, p_to timestamp with time zone)
 RETURNS TABLE(
   id uuid,
   visitor_id text,
   user_id uuid,
   started_at timestamp with time zone,
   landing_path text,
   device_type text,
   source text,
   medium text,
   campaign text,
   locale text
 )
 LANGUAGE sql
 STABLE
 SET search_path TO 'public'
AS $function$
  SELECT
    s.id,
    s.visitor_id,
    s.user_id,
    s.started_at,
    s.landing_path,
    s.device_type,
    lower(coalesce(
      nullif(substring(s.entry_link FROM '[?&]utm_source=([^&#]+)'), ''),
      a.last_utm_source,
      nullif(substring(s.landing_referrer FROM '^[a-zA-Z]+://(?:www\.)?([^/:?#]+)'), ''),
      'direct'
    )),
    lower(coalesce(
      nullif(substring(s.entry_link FROM '[?&]utm_medium=([^&#]+)'), ''),
      a.last_utm_medium,
      'none'
    )),
    lower(coalesce(
      nullif(substring(s.entry_link FROM '[?&]utm_campaign=([^&#]+)'), ''),
      a.last_utm_campaign,
      'none'
    )),
    s.locale
  FROM public.user_tracking_sessions s
  LEFT JOIN public.user_attributions a ON a.visitor_id = s.visitor_id
  WHERE s.started_at >= p_from AND s.started_at < p_to;
$function$;