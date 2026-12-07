# Analytics

Status: Removed with the greenfield reset. Migrations stay. Client modules under `src/analytics/` are not in this branch. When they return, paths must avoid ad-filter keywords (D31).

The sections below describe that previous tree.

Consented journey tracking through the Supabase Edge Function `track-client-event` and owner-only Postgres tables (D55).

## 1. Consent

| Category | Gates | Default before a choice |
|---|---|---|
| Preferences | Remembering language, sound, and the plain-mode offer | Off |
| Experience | Journey tracking and error reports | Off |
| Marketing | UTM and share attribution | Off |

- `src/analytics/consent-store.ts` — `portfolio.consent:v1`, `consentAllows`, `subscribeConsent`; marketing off clears `portfolio.attribution:v1`.
- `src/panels/consent/` — banner and customize UI; Cookies reopen from the plain footer and HUD menu (`requestConsentOpen`).
- Experience HUD: `ConsentHost` in `src/hud/hud-root.tsx`; narrow viewports set `--consent-dock-lift` so the dock stays above the banner (W31).
- Plain: `ConsentHost` in `src/plain/plain-layout.tsx`; `mountConsentClient()` for static pages once `src/main.tsx` wires it (bead u6b.8.2).

Sign-in is never gated. Journey events and XP require experience consent.

`registerConsentGate` in `src/analytics/track-consent-gate.ts` is wired from `consent-store` after load so the queue respects the visitor’s choices.

## 2. Client tracker

- Allowlist SSOT: `src/analytics/events.ts` → `node scripts/generate-event-allowlist.mjs` → `supabase/functions/track-client-event/allowlist.ts` and `supabase/snippets/event-allowlist.sql` (parity: `tests/analytics/events.test.ts`).
- Queue: `src/analytics/track-queue.ts` — cap 50, batches of 20, 1.5 s idle flush, `sendBeacon` on hide; visitor id (`localStorage`) and session id (`sessionStorage`).
- Sends only when `VITE_SUPABASE_URL` is set and experience consent is on; endpoint `${VITE_SUPABASE_URL}/functions/v1/track-client-event`.
- Attribution: `src/analytics/attribution.ts` (marketing consent; 180-day cookie + storage).
- Delegated clicks: `src/analytics/track-clicks.ts` (`data-track-id`, optional `data-track-*` fields).
- Init: `initAnalytics()` from `src/main.tsx`; experience events via `attachExperienceTracking` in `src/app.tsx` (`stage_entered`, `gate_passed`, `stage_jumped`, `webgl_context_lost`).
- Dev log: `[Analytics] <event_name>` in non-production builds.
- Sign-in session: both managers read the Supabase session (access token, anon merge on sign-in) through `watchAuthSession` in `src/analytics/watch-auth-session.ts`, which loads `src/admin/supabase-client.ts` with a dynamic `import()`.
- Do not statically import `src/admin/**`, `@supabase/supabase-js` or `@refinedev/*` from public code: the client lands in the public entry chunk and `scripts/check-admin-split.mjs` fails. `tests/analytics/admin-split.test.ts` guards the source.

## 3. Scope

Visitors are anonymous unless they sign in for XP. Events are named `<area>_<object>_<action>`. See Port `docs/features/analytics/README.md` for the full event catalogue.

## 4. Backend (local)

### Tables

| Table | Purpose |
|---|---|
| `user_tracking_sessions` | One row per visit; stores hashed IP and user agent, landing context, optional `user_id` |
| `user_tracking_events` | Timeline rows with `properties` JSONB and `user_tracking_events_name_check` allowlist |
| `user_attributions` | First/last UTM touch per `visitor_id` or `user_id` (not purged with sessions) |
| `user_tracking_ignored_users` | Authenticated users whose events the function skips |

RLS: `authenticated` may **select** only when `private.is_owner()`; writes use the Edge Function service role only.

### Edge Function

`supabase/functions/track-client-event/` — `handler.ts` (pure, Vitest) + `index.ts` (Deno). Validates session UUID, filters by allowlist, blocks server-only events from browsers, rate limit **120 events/minute/session** and **600/minute/IP hash**, hashes IP/UA with `TRACKING_IP_HASH_SALT`, upserts the session, inserts events.

### Owner RPCs

- `owner_get_tracking_sessions(visitor_id, limit)`
- `owner_get_tracking_events(visitor_id, limit)`

### Retention

`tracking_purge_stale_sessions(days default 90)` deletes stale sessions (events cascade). Granted to `service_role` for a future cron job; attributions are kept while the account exists.

### Tests

- pgTAP: `supabase/tests/tracking_rls.test.sql`
- Vitest: `tests/supabase/track-client-event-handler.test.ts`

## Known gaps

- Privacy page linked from the consent banner is not written yet.
- Plain static pages may still need `mountConsentClient()` for consent without full React hydration.
- Scheduled cron for `tracking_purge_stale_sessions` is not configured locally.
- Full admin journey/health RPCs from the Port spec are not implemented yet.
- `TRACKING_IP_HASH_SALT` must be set in production; local stack uses a dev default.