# Analytics

Status: In progress. Consent, both trackers, the facade and the event wiring are built; the client allowlist is the database's event list.

First-party tracking through the Supabase Edge Function `track-client-event` and owner-only Postgres tables. Paths avoid ad-filter keywords (D31). Consent tiers and the bypass audit: `docs/analytics/CONSENT-AND-TELEMETRY.md`.

## 1. Consent

| Category | Gates | Default before a choice |
|---|---|---|
| Preferences | Remembering language, sound, and the plain-mode offer | On |
| Experience | Journey tracking (persistent anonymous id) | Off |
| Marketing | UTM and share attribution | Off |

- `src/analytics/consent-gate.ts`: `portfolio.consent:v1`, `readConsentState`, `writeConsentState`, `isExperienceConsentGiven`; Global Privacy Control turns Experience and Marketing off.
- `src/analytics/consent-enforcement.ts`: `applyConsentEnforcement` starts exactly one tracker per choice: `journeyTracking` when Experience is accepted, `anonymousTelemetry` otherwise (declined or pending). It runs from `BootApp` and `PlainScreen` on mount and on every consent change.
- `src/panels/consent/`: `ConsentBanner` and `mountConsentClient` (own React root on `body`).

## 2. Trackers

- `src/analytics/journey-tracking/manager.ts` (`journeyTracking`) and `src/analytics/anonymous-telemetry/manager.ts` (`anonymousTelemetry`) expose `pageView(path)` and `trackEvent(input)`. Each is a no-op outside its tier, drops names missing from the allowlist, strips blocked property keys (`message`, `email`, `token`, …), queues (cap 50, batch 20, 1.5 s idle flush, beacon on hide) and sends `session_started` on start. A beacon cannot set headers, so `track-client-event` reads the visitor's token from the body's `access_token` when the request has no `Authorization` header (D69).
- Allowlist: `src/analytics/journey-tracking/allowed-events.ts` → `node scripts/generate-event-allowlist.mjs` → `supabase/functions/track-client-event/allowlist.ts` and `supabase/snippets/event-allowlist.sql`.
- Sign-in: `watchAuthSession` in `src/analytics/watch-auth-session.ts` loads `src/admin/supabase-client.ts` with a dynamic `import()`.

## 3. Facade

`src/analytics/track.ts` is the only analytics module public code calls for events: `trackEvent(input)` (fills `page_path` from the current path) and `trackPageView(path)`. Both forward to both trackers; the trackers gate themselves, so the facade holds no consent logic.

## 4. Event wiring

Names are the database's (`user_tracking_events_name_check`); the client list is that check minus the server-only `xp_awarded` and `level_reached`, and `tests/analytics/allowlist-db-parity.test.ts` parses the newest migration so the two cannot drift.

| Event | Call site | Properties |
|---|---|---|
| `session_started` | each tracker on start | `privacy_tier` (anonymous tier) |
| `page_view` | `useTrackPageViews` (`src/app/use-track-page-views.ts`) in `SiteRoute`: initial load and every router navigation, one per path change | path only |
| `gate_passed` | `attachExperienceTracking` (`src/app/attach-experience-tracking.ts`), store subscription from `BootApp`, when the phase goes from `gate` to `running` | `stage` |
| `stage_entered` | same, on every stage change | `stage`, `stage_index` |
| `stage_completed` | same, when the stage index moves on by one (not on a jump) | `stage`, `stage_index` of the stage left |
| `stage_jumped` | `HudRuler` tab click and `HudDock` mark | `to_stage`, `source` |
| `webgl_context_lost` | `webglcontextlost` listener in `WorldCanvas` | `tier` |
| `nav_click` | delegated: dock menu items and mark, plain HUD back link | `target_key` |
| `cta_click` | delegated: the "See all projects" link on Shipped (`stage-all-projects`) and Explore (`explore-list`) | `target_key` |
| `menu_opened` | delegated: dock menu button while closed | `target_key` |
| `contact_opened` | delegated: dock email pill | `target_key`, `link_host` (`mailto`) |
| `works_layout_changed` | delegated: Explore's Cards / Map switch, only from the option not on screen (`explore-view`) | `target_key`, `layout` |
| `project_quick_look_opened` | delegated: Works card still | `target_key`, `project_id` |
| `project_opened` | delegated: Explore tiles, Works View links (cards, deck, show, sheet) | `target_key`, `project_id` (slug) |
| `project_link_clicked` | delegated: project outbound links (`projectLinks`) | `target_key`, `kind`, `project_id`, `link_host` |
| `language_switched` | `HudLanguage`, `PlainHud`, `PlainTopbar` | `from`, `to` |
| `sound_toggled` | `HudSound` | `on` |
| `page_left` | `attachExitTracking` (`src/app/attach-exit-tracking.ts`) from `SiteRoute`: each time the page is hidden (close, tab or app switch) | in the experience `stage`, `stage_progress` (0–100, written by `attachExperienceTracking` through `setExitStage`); on a plain page `scroll_pct` |
| `project_section_viewed` | `ProjectRail` (`src/plain/project/project-rail.tsx`), when the section crossing the middle of the viewport changes | `section` (section slug) |
| `project_media_opened` | `useProjectMediaTracking` (`src/plain/project/use-project-media-tracking.ts`): the open button on a project page picture | `project_id` (slug), `media_id` |
| `project_embed_played` | same: the play button on an embed | `project_id` (slug), `media_id` |
| `error_boundary_caught` | `attachErrorTracking` (`src/app/attach-error-tracking.ts`): `error` on `window` | `error_message` (URLs reduced to their path, 200 characters), `source` path, `line` |
| `api_error` | same: `unhandledrejection` | `error_message` |

Delegated clicks: `attachClickTracking` (`src/app/attach-click-tracking.ts`), attached from `SiteRoute`, handles `[data-track-id]`. The event is the element's `data-track-event` when the allowlist has it, otherwise `nav_click` for a link and `cta_click` for anything else. Every other `data-track-*` field becomes a snake_case property (`data-track-project-id` → `project_id`); an off-site link adds its host only. Ids are fixed keys or content slugs, never visible text.

Rules:

- Do not import analytics from `src/engine/core`: the core stays pure (ESLint boundary).
- Do not send events from inside the frame loop: the store listener compares fields and sends only on a change, so it allocates nothing per frame.
- Do not send a name the database check lacks: the function inserts a batch in one statement, so one such event fails the whole batch, `page_view` included.
- Do not name a property `message`: both blocklists drop it silently; use `error_message`.
- Do not statically import `src/admin/**`, `@supabase/supabase-js` or `@refinedev/*` from public code: the client lands in the public entry chunk and `scripts/check-admin-split.mjs` fails (`tests/analytics/admin-split.test.ts`).
- `/admin` sends nothing: the page view hook and the delegated listeners live in `SiteRoute`.
- Do not listen for `page_left` on `document` or without capture: the trackers flush on `document` `visibilitychange`, so a later listener queues the event after the beacon and it is lost until the next visit.
- Do not fingerprint (canvas, fonts, audio, hardware): the session carries viewport, time zone and optional Client Hints (`src/analytics/visit-context.ts` `visitContext`, `clientHints`).

Tests: `tests/analytics/track.test.ts`, `tests/analytics/visit-context.test.ts`, `tests/analytics/allowlist-db-parity.test.ts`, `tests/app/use-track-page-views.test.tsx`, `tests/app/attach-experience-tracking.test.ts`, `tests/app/attach-click-tracking.test.ts`, `tests/app/attach-error-tracking.test.ts`, `tests/supabase/visitor-context.test.ts`.

## 5. Backend

| Table | Purpose |
|---|---|
| `user_tracking_sessions` | One row per visit; hashed IP and user agent, landing context, optional `user_id`; `country`, `city`, `network_org`, `browser`, `os`, `device_model`, `viewport`, `timezone` (D62) |
| `user_tracking_events` | Timeline rows with `properties` JSONB and the `user_tracking_events_name_check` constraint |
| `user_attributions` | First/last UTM touch per `visitor_id` or `user_id` |
| `user_tracking_ignored_users` | Authenticated users whose events the function skips |

RLS: `authenticated` may select only when `private.is_owner()`; writes use the Edge Function service role. `supabase/functions/track-client-event/`: `handler.ts` (pure, Vitest) and `index.ts` (Deno) validate the session, filter by the allowlist, rate limit (120 events per minute per session, 600 per IP hash) and insert each batch in one statement. For a signed-in Experience session the stored events then earn XP through `award_xp` (`xp-awards.ts`, `docs/features/progression/README.md` § 6.4 step 3); the reply carries `awards`. Retention: `tracking_purge_stale_sessions(days default 90)`.

Visit context (D62, `supabase/functions/track-client-event/visitor-context.ts`): on the batch holding `session_started` the function looks the client IP up at ipapi.co (1.5 s timeout, public addresses only, failure stores nothing) and parses browser and OS from the user agent, preferring Client Hints from the session when present (`ua_platform`, `ua_platform_version`, `ua_brands`, `device_model`). Country is kept for every visit; city and network name (`network_org`, the ISP or company owning the address) only when the session says `privacy_tier: 'experience'`. The IP is never stored. The client sends `viewport`, `timezone`, optional Client Hints (`clientHints` in `src/analytics/visit-context.ts`, patched onto the session before the first flush) and `privacy_tier`. A later flush that only carries hints patches `browser` / `os` / `device_model` without a second IP lookup. `owner_insights_visitor_journey` returns those columns; the admin's visitor page reads each visit as a story (`src/admin/insights/journeys/visitor-story*.ts(x)`): who (place, network, browser, device model, source), then each step in words with the time spent on it.

## Known gaps

- Consent has no database event name: the banner being shown and the choice made are not tracked.
- The play link sends nothing: `project_play` (the Edge Function's play counter) is not in the database check and no database name fits, so `play_count` does not grow from the client.
- Not sent yet: `plain_offer_opened`, `works_filter_applied`, `project_media_played`, `project_shared`, `contact_submitted`/`success`/`failed`, `auth_*` and `profile_opened` from public code.
- `stage_completed` counts a ruler jump to the adjacent stage as a completion.
- Accepting Experience mid-visit starts a journey session without a `page_view` for the page on screen; the next navigation sends one.
- Privacy page linked from the consent banner is not written yet.
- Scheduled cron for `tracking_purge_stale_sessions` is not configured.
- `TRACKING_IP_HASH_SALT` must be set in production; the local stack uses a dev default.
- Migration `20261208100000_visitor_context.sql` and `track-client-event` are live (2026-12-08); viewport, time zone, `page_left` and `project_section_viewed` arrive only once the site with the new client is deployed. Sessions before that have no place, network, browser or OS.
- Migration `20261211120000_visitor_device_model.sql` and a redeployed `track-client-event` are on hosted (2026-12-11); Client Hints arrive after the next site deploy.
- ipapi.co's free tier allows 1000 lookups a day; past that a session keeps browser and OS only.
- The privacy page must name the IP lookup (ipapi.co) and the stored place and network.
- Stage dwell is the time to the next event; a visitor idle on one stage counts as dwelling on it.
