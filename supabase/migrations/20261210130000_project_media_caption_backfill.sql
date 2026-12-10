-- Block media that only had Alt used to draw that text under the figure.
-- Copy Alt into Caption when English Caption is empty so the split fields keep the line.
-- Local only until the owner approves a remote apply (D28).

UPDATE public.project_media
SET caption = alt
WHERE slot = 'block'
  AND alt IS NOT NULL
  AND coalesce(nullif(btrim(alt ->> 'en'), ''), '') <> ''
  AND (
    caption IS NULL
    OR coalesce(nullif(btrim(caption ->> 'en'), ''), '') = ''
  );

-- DOWN (manual): clear Caption only where it still exactly matches Alt.
-- UPDATE public.project_media
-- SET caption = NULL
-- WHERE slot = 'block' AND caption IS NOT NULL AND alt IS NOT NULL AND caption = alt;
