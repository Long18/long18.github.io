# Worker brief — long18_github_io-u6b.8.2

Status: Draft

## Worker contract

- Do only the bead task named. Do not expand scope.
- Do not rethink architecture; follow `docs/foundation/architecture.md` and `CLAUDE.md`.
- Do not use thinking/reasoning mode. Execute → test → report.
- Report in exact STATUS/METRICS shape from `docs/orchestration/orchestrator-brief.md`.
- If blocked, stop and return ASK. Do not invent policy.
- Time limits: no single command runs longer than 10 minutes, and a whole task longer than 30 minutes. Do not download browsers, SDKs or other large binaries (`playwright install` included); use what is installed. If a command hits its limit, kill it, report `STATUS: fail` with the command and its last output, and ASK.
- Do not commit or push. Do not add packages unless the brief says so.
- Claim with `bd update <id> --claim`; close with `bd close <id>` only when acceptance passes.
- Other workers run in parallel: touch ONLY the files listed under "Owns".
- Other workers run at the same time (u6b.8.1: `src/panels/consent/**`, `src/analytics/consent-*.ts`, `src/hud/hud-root.tsx` (mount + dock lift only), `src/plain/plain-layout.tsx` (Cookies link only), i18n `consent.*`; u6b.8.3: `supabase/migrations/<new>_tracking.sql`, `supabase/functions/track-client-event/**`, `supabase/tests/tracking*`; u6b.9.1: `supabase/migrations/<new>_progression.sql`, `supabase/functions/award-xp/**`, `supabase/tests/progression*`, `src/content/schema/progression*.ts`). Touch only what you own. If `pnpm verify` fails only in files you do not own, wait 60 s, rerun once, then report naming them.
- Run `pnpm verify` with a watchdog: `perl -e 'alarm 600; exec @ARGV' pnpm verify`. Lint fails on any warning.
- Specs are in `/Users/long18/Desktop/Projects/Port` (read-only). This repo re-implements them clean and structured: one public thing per file, files under 200 lines, no hardcoded user-facing text, `src/engine/core/**` imports nothing outside core.
- Icons: reuse the app's existing icon (`public/favicon.ico`) if one is ever needed; never draw new ones.
- **Do not touch another session's uncommitted files** (they are not yours and are not committed yet): `src/plain/project/**`, `src/plain/project-page.tsx`, `src/admin/**`, `src/components/ui/**`, `src/lib/**`, `components.json`, `src/styles/project-page.css`, `tests/admin/**`, `tests/plain/project-page.test.tsx`, `tests/plain/projects-pages.test.tsx`, and their `plain.project.*`/admin keys in i18n. Never revert them; if verify fails only because of them, report it.
- i18n: add only keys with your prefix; never reorder or reformat other keys.
- No new packages. Sends only to the local function URL from env (`VITE_SUPABASE_URL` + `/functions/v1/track-client-event`); no request when env is absent or consent is missing.

## Bead

`long18_github_io-u6b.8.2` — Tracking client: event allowlist, batched queue, ids and attribution

## Goal

Spec: `/Users/long18/Desktop/Projects/Port/docs/features/analytics/README.md` §2–§4, §6; research `/Users/long18/Desktop/Projects/Port/docs/research/conventions/fair-pay-tracking.md`.
1. `src/analytics/events.ts`: the allowlist (~38 `<area>_<object>_<action>` names from the spec) as the single source; `scripts/generate-event-allowlist.mjs` writes it into `supabase/functions/track-client-event/allowlist.ts` and a SQL check fragment (`supabase/snippets/event-allowlist.sql`); a parity test fails if they drift. (The backend worker builds the function; you only generate its allowlist file.)
2. `src/analytics/track-queue.ts`: batched queue (max 50, batches of 20, every 1.5 s, `sendBeacon` on page hide), visitor id and session id, consent-gated; `[Analytics]` dev log.
3. `src/analytics/attribution.ts`: UTM / `ref`, first and last touch, 180-day window.
4. `src/analytics/track-clicks.ts`: delegated `data-track-id` clicks.
5. Wire init once in `src/main.tsx` (and experience events from `src/app.tsx` if the spec lists them, e.g. stage entered, hold completed, jump) — one line each; error reports only after consent (§6), plus `webgl_context_lost`.
6. `docs/features/analytics/README.md` tracking section.

## Tests

Unit tests with fake timers/fetch: batching sizes and timing, beacon on hide, no send without consent or env, attribution windows, allowlist rejects unknown names, parity test. `pnpm verify` passes.

## Owns

`src/analytics/**` (not `consent-*`), `scripts/generate-event-allowlist.mjs`, `supabase/functions/track-client-event/allowlist.ts`, `supabase/snippets/event-allowlist.sql`, `src/main.tsx`, `src/app.tsx` (init lines), tests, analytics README tracking section.

## Report path

`/private/tmp/claude-502/-Users-long18-Desktop-Projects-long18-github-io/467ff289-5818-487b-8e06-b68f2fbffe61/scratchpad/long18_github_io-u6b.8.2.txt` — only there, not under docs/.

## Known gaps

- None recorded yet.
