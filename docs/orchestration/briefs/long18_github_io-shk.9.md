# Worker brief — long18_github_io-shk.9

Status: Draft

Read [admin-port-contract.md](admin-port-contract.md) first.

## Goal

The Overview's Visitors half matches Port `/Users/long18/Desktop/Projects/Port/prototypes/admin/index.html` (from `adm-subhead` "Visitors" to the end). `admin.css` section "Overview"; `admin.js` "Charts".

## Gaps to close

- `adm-subhead` "Visitors" with "Open Insights →".
- Four metric cards: Visitors · 7 days (distinct visitor ids), Projects opened · 7 days (`project_opened` events), Signed-in visitors (`visitor_profile` rows), XP awarded · 7 days (sum of `xp_award.xp`). Trend badge = change against the 7 days before, "+12%" style, up/down colours as Port.
- Trends card: `.seg` Visits / Sign-ups / Top projects and `.seg` 7d / 30d / 90d (30d default). Visits: SVG area chart per day; Sign-ups: bars per week; Top projects: Port's `.rank` list with bars. Draw the SVG by hand like Port's `admin.js` charts; no chart library.
- Recent activity: latest sessions (avatar letter, display name or "Anonymous visitor", landing path as `code`, relative time, device badge, "N sessions"), each linking to Insights → Journeys; pager of 6; "All journeys →".
- Data: reuse the owner RPCs in `supabase/migrations/20261124110000_tracking_owner.sql` (`owner_insights_traffic`, `owner_insights_sessions`). If a number needs a new aggregate, ASK; do not write a migration.

## Files you own

New files under `src/admin/overview/visitors/`, plus one import line in `src/admin/overview-page.tsx`, and `src/admin/admin-overview.css` (Visitors rules only).

## Check

Screen: `overview` (scroll the page; take a full-page shot by hand if needed). Vitest for trend % and chart point scaling.

## Known gaps

- Needs shk.7 (sample rows) and shk.8 to be done first.
