# Consent, compliance probes & telemetry tiers
Status: In progress (D61: consent v1 schema, pseudonymous tier implemented; GPC and bypass probe active; Privacy Policy at `/privacy/`, D70)

Portfolio separates **third-party/marketing analytics** from **first-party product telemetry**. The cookie banner UI is unchanged; behavior depends on the user's **Experience** and **Marketing** choices (`portfolio.consent:v1`).

## Consent categories

| Category | Purpose | When declined |
|----------|---------|----------------|
| Preferences | Theme, locale, local settings | Stored choice only (essential cookies still work) |
| Experience | Full journey + Vercel/legacy analytics + error reports | Pseudonymous telemetry only (see below) |
| Marketing | UTM / attribution cookies | Attribution cleared |

**Decline** on the banner turns off **Experience + Marketing** but keeps **Preferences** accepted (`REJECT_TRACKING_CHOICES` in `consent-enforcement.ts`).

**Global Privacy Control** (browser signal) forces Experience and Marketing off even if the stored choice is Accept.

## Three telemetry tiers

### 1. Full journey (Experience accepted)

- `JourneyTrackingManager` — clicks, attribution, session IDs in storage, `track-client-event`
- Error reporting (Sentry when DSN is set)
- Docs: `docs/features/analytics/README.md`

### 2. Pseudonymous product telemetry (Experience declined or pending)

- `anonymousTelemetry` (`src/analytics/anonymous-telemetry.ts`)
- Same Edge Function: `track-client-event`, same allowlist events
- **No** UTM, **no** third-party scripts, **no** persistent journey marketing IDs
- Properties include `privacy_tier: "pseudonymous"` and optional `subject_key` (SHA-256 of internal user id; no email/name on the wire)
- Logged-in users are linked server-side via JWT (admin journey views use `user_id` as today)
- `journeyTracking.*` calls are mirrored here when `isExperienceConsentGiven()` is false

### 3. Off (third-party only)

- GA / Vercel / marketing cookies and attribution stay disabled when consent says so
- `consent-enforcement.ts` runs on every consent write, clear, or cross-tab storage sync

## Key modules

| Module | Role |
|--------|------|
| `consent-gate.ts` | Read/write v1 consent, GPC, subscribe |
| `consent-enforcement.ts` | Cookies, journey stop/start, anon start/stop |
| `consent-bypass-probe.ts` | CI/static checks (CookieBlock-style implicit/ignored choice) |
| `anonymous-telemetry.ts` | First-party queue + flush when journey is gated |
| `pseudonym.ts` | `subject_key` hashing (fixed salt, not configurable) |

Boot: `src/main.tsx` calls `applyConsentEnforcementFromState` after registering the consent change handler.

## Auth

`authProvider` always emits first-party auth journey events (`auth_login`, `auth_register`, identify).
Vercel Analytics / Sentry run only when Experience consent is given.

## Compliance CI

```bash
pnpm test:consent-bypass
```

Includes allowlist audit (`consent-bypass-audit.test.ts`): no tracker hosts in `index.html` / `src` without consent gate markers.

Third-party requests (e.g. `google-analytics.com`) after reject are flagged; **first-party** `track-client-event` for pseudonymous tier is expected and not a bypass violation.

## Privacy notes

- Pseudonymous tier still processes personal data when a user is logged in (server stores `user_id` from JWT). Document in Privacy Policy as service/product operation, not ad profiling.
- Do not send email, names, or access tokens in event properties (shared blocklists on client and Edge Function).

## Related

- `docs/features/analytics/README.md` — event names, hooks, allowlist sync
- `docs/features/admin/README.md` — Insights screens (Journeys, Tracking health)
- `../SECURITY.md` — PR checklist for new tracking

## Known gaps

- The policy (`src/content/privacy/privacy-en.ts`, `privacy-vi.ts`) is written from the code. Do not change tracking, storage or a data processor without changing both files in the same commit: the published page would then misstate what the site records.
- No automatic retention: `tracking_purge_stale_sessions` exists but nothing schedules it, and the policy says so.
- The banner's Preferences description names sound and the plain-mode offer, but only the language is stored.
- Marketing cookies list in `consent-enforcement.ts` may need update when new vendors added
- `consent-bypass-probe.ts` only checks `index.html` and `src`; edge functions not scanned