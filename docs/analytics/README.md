# Analytics Documentation
Status: In progress (D61: consent v1, pseudonymous tier, GPC, bypass probe implemented; Privacy Policy text pending)

This folder contains analytics-related documentation for the portfolio v4.

## Contents

- [CONSENT-AND-TELEMETRY.md](CONSENT-AND-TELEMETRY.md) — Consent categories, three telemetry tiers, key modules, compliance CI
- `features/analytics/README.md` — Event names, hooks, allowlist sync (see `docs/features/analytics/`)

## Related

- `docs/features/admin/README.md` — Insights screens (Journeys, Tracking health)
- `../SECURITY.md` — PR checklist for new tracking

## Known gaps

- Privacy Policy text for pseudonymous tier not yet written
- Marketing cookies list may need update when new vendors added
- `consent-bypass-probe.ts` only checks `index.html` and `src`; edge functions not scanned