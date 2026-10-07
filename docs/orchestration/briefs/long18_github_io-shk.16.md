# Worker brief — long18_github_io-shk.16

Status: Draft

Read [admin-port-contract.md](admin-port-contract.md) first.

## Goal

Insights → Journeys and Tracking health match Port `/Users/long18/Desktop/Projects/Port/prototypes/admin/insights.html?tab=journeys` and `?tab=health`.

## Gaps to close

- Journeys: card "Recent sessions" with search; columns Visitor (name or "Anonymous visitor"), Source, Campaign, Pages, Events, Device badge, Started (relative); pager. Choosing a row opens the detail beside the list (kit `ListDetailLayout`): the session's steps in order (page, time spent, events on it), then Stop tracking (signed-in visitors only; anonymous ones show it disabled with Port's wording) and Delete data (behind `src/admin/kit/confirm-dialog.tsx`, then a toast). RPCs: `owner_insights_sessions`, `owner_insights_session_steps`, `owner_ignore_visitor`, `owner_unignore_visitor`, `owner_delete_visitor_data`.
- Tracking health: summary line "1,912 events · 27 of 34 names sent by browsers · 0 refused · 0 batches rate-limited · +6% vs the 24 h before" built from `owner_insights_health`; card "Events by hour · last 24 h" (24 bars, SVG or CSS); "Top events" bar list; "Silent · allowlisted, never fired in 24 h" chips. If refused or rate-limited counts are not recorded anywhere, show "—" and say so in NOTES; do not invent tables.

## Files you own

`src/admin/insights/journeys/**`, `src/admin/insights/health/**`, the two tab-panel lines in `insights-section.tsx`, `src/admin/admin-insights.css` (their rules only).

## Check

Screens: `insights-journeys insights-health`. Vitest for time-spent between events and the 24-hour bucketing.

## Known gaps

- Needs shk.15 and shk.7 first.
