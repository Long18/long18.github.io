# Worker brief — long18_github_io-shk.15

Status: Draft

Read [admin-port-contract.md](admin-port-contract.md) first.

## Goal

Insights → Traffic matches Port `/Users/long18/Desktop/Projects/Port/prototypes/admin/insights.html` (default tab). Port spec §7 and Port `docs/features/analytics/README.md`.

## Gaps to close

- Section head with tabs Traffic · Journeys · Tracking health (`?tab=traffic|journeys|health`).
- Filter row: From and To dates (default last 30 days), All sources, All campaigns (and medium if the RPC supports it), Refresh on the right.
- Five metric cards: Sessions, Events, Shares (`project_shared`), Top campaign (badge), Sign-ups (`auth_signin_success`).
- Sub `.seg` Traffic · Content · Sign-ups · Conversion, each a pair of bar-list cards as Port: Traffic by source / by campaign; Content = destination pages; Sign-ups by source; Conversion (a project tried) by first and last touch.
- Data from `owner_insights_traffic` in `supabase/migrations/20261124110000_tracking_owner.sql` (already applied locally). If it lacks a breakdown Port shows, ASK; do not edit that migration.
- Replace `src/admin/insights/insights-page.tsx` with an `InsightsSection` (section head + tabs) and a `traffic/` folder; leave Journeys and Health as empty tab panels for shk.16.

## Files you own

`src/admin/insights/**`, new `src/admin/admin-insights.css`, `src/admin/admin-app.tsx` (the insights route element only).

## Check

Screen: `insights-traffic`. Vitest for bar scaling and filter → RPC args.

## Known gaps

- Needs shk.7 (sample rows).
