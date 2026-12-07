-- Migration: Add appStore link to project.links JSONB
-- The links column is JSONB, so this migration updates existing records
-- to include appStore URL where metrics indicate App Store presence.

-- Update Heroic Defense (p1000001) to add App Store link
-- Metrics show app_store source: 6742034673 with 50K downloads
UPDATE public.project
SET links = jsonb_set(
  links,
  '{appStore}',
  to_jsonb('https://apps.apple.com/app/id6742034673'::text)
)
WHERE id = 'p1000001-0000-4000-8000-000000000001';

-- For any project with app_store in metrics but no appStore link, add placeholder
-- (This is a safety net; actual URLs should be added via admin)
UPDATE public.project
SET links = jsonb_set(
  links,
  '{appStore}',
  to_jsonb('')
)
WHERE links ? 'appStore' = false
  AND metrics->'downloads'->'sources' @> '[{"store": "app_store"}]'::jsonb;