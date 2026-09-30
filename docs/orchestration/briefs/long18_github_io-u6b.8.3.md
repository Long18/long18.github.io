# Worker brief — long18_github_io-u6b.8.3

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
- Other workers run at the same time (u6b.8.1: `src/panels/consent/**`, `src/analytics/consent-*.ts`, `src/hud/hud-root.tsx` (mount + dock lift only), `src/plain/plain-layout.tsx` (Cookies link only), i18n `consent.*`; u6b.8.2: `src/analytics/**` except `consent-*`, `scripts/generate-event-allowlist.mjs`, `src/main.tsx`/`src/app.tsx` (one init line each); u6b.9.1: `supabase/migrations/<new>_progression.sql`, `supabase/functions/award-xp/**`, `supabase/tests/progression*`, `src/content/schema/progression*.ts`). Touch only what you own. If `pnpm verify` fails only in files you do not own, wait 60 s, rerun once, then report naming them.
- Run `pnpm verify` with a watchdog: `perl -e 'alarm 600; exec @ARGV' pnpm verify`. Lint fails on any warning.
- Specs are in `/Users/long18/Desktop/Projects/Port` (read-only). This repo re-implements them clean and structured: one public thing per file, files under 200 lines, no hardcoded user-facing text, `src/engine/core/**` imports nothing outside core.
- Icons: reuse the app's existing icon (`public/favicon.ico`) if one is ever needed; never draw new ones.
- **Do not touch another session's uncommitted files** (they are not yours and are not committed yet): `src/plain/project/**`, `src/plain/project-page.tsx`, `src/admin/**`, `src/components/ui/**`, `src/lib/**`, `components.json`, `src/styles/project-page.css`, `tests/admin/**`, `tests/plain/project-page.test.tsx`, `tests/plain/projects-pages.test.tsx`, and their `plain.project.*`/admin keys in i18n. Never revert them; if verify fails only because of them, report it.
- i18n: add only keys with your prefix; never reorder or reformat other keys.
- **D28: local only.** New migration files run only on this repo's local stack (`pnpm db:reset`, project `long18-portfolio`, ports 553xx). Never run `supabase link`, `login`, `db push`, `functions deploy`, or any remote/projects command; never stop other local stacks. Do not edit applied migrations. Auth provider settings (Google, GitHub) are owner steps: do not change auth config; list them in Known gaps.

## Bead

`long18_github_io-u6b.8.3` — Tracking backend: tables, track-client-event function, rate limit, cleanup (local)

## Goal

Spec: `/Users/long18/Desktop/Projects/Port/docs/features/analytics/README.md` §2, §5 (four tracking tables: session, event, attribution, error or as listed; 120/600 per minute rate limit; IP hashing; 90-day cleanup; owner read functions), research `/Users/long18/Desktop/Projects/Port/docs/research/conventions/fair-pay-tracking.md`. Follow the existing function pattern (`supabase/functions/publish/handler.ts` pure + `index.ts` Deno).
1. Migration with the tables, RLS (insert only through the function's service role; owner read via `private.is_owner()`), a CHECK against the allowlist (include the generated `supabase/snippets/event-allowlist.sql` content; the client worker generates it — if it is not there yet, define the check from the spec list and note it), cleanup function for 90 days.
2. `supabase/functions/track-client-event/handler.ts` (pure, testable in Vitest) + `index.ts`: validate batch, allowlist, rate limit, hash IP with a salt from env, insert.
3. pgTAP for RLS and the check; Vitest for the handler.

## Tests

pgTAP passes on the local stack; handler unit tests (accept/reject, rate limit, hashing); `pnpm verify` passes.

## Owns

`supabase/migrations/<new>_tracking.sql`, `supabase/functions/track-client-event/handler.ts`, `index.ts`, `supabase/tests/tracking*.sql`, `tests/supabase/track-client-event*.test.ts`, `docs/features/analytics/README.md` (backend section).

## Report path

`/private/tmp/claude-502/-Users-long18-Desktop-Projects-long18-github-io/467ff289-5818-487b-8e06-b68f2fbffe61/scratchpad/long18_github_io-u6b.8.3.txt` — only there, not under docs/.

## Known gaps

- None recorded yet.
