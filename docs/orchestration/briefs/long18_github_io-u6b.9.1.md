# Worker brief — long18_github_io-u6b.9.1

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
- Other workers run at the same time (u6b.8.1: `src/panels/consent/**`, `src/analytics/consent-*.ts`, `src/hud/hud-root.tsx` (mount + dock lift only), `src/plain/plain-layout.tsx` (Cookies link only), i18n `consent.*`; u6b.8.2: `src/analytics/**` except `consent-*`, `scripts/generate-event-allowlist.mjs`, `src/main.tsx`/`src/app.tsx` (one init line each); u6b.8.3: `supabase/migrations/<new>_tracking.sql`, `supabase/functions/track-client-event/**`, `supabase/tests/tracking*`). Touch only what you own. If `pnpm verify` fails only in files you do not own, wait 60 s, rerun once, then report naming them.
- Run `pnpm verify` with a watchdog: `perl -e 'alarm 600; exec @ARGV' pnpm verify`. Lint fails on any warning.
- Specs are in `/Users/long18/Desktop/Projects/Port` (read-only). This repo re-implements them clean and structured: one public thing per file, files under 200 lines, no hardcoded user-facing text, `src/engine/core/**` imports nothing outside core.
- Icons: reuse the app's existing icon (`public/favicon.ico`) if one is ever needed; never draw new ones.
- **Do not touch another session's uncommitted files** (they are not yours and are not committed yet): `src/plain/project/**`, `src/plain/project-page.tsx`, `src/admin/**`, `src/components/ui/**`, `src/lib/**`, `components.json`, `src/styles/project-page.css`, `tests/admin/**`, `tests/plain/project-page.test.tsx`, `tests/plain/projects-pages.test.tsx`, and their `plain.project.*`/admin keys in i18n. Never revert them; if verify fails only because of them, report it.
- i18n: add only keys with your prefix; never reorder or reformat other keys.
- **D28: local only.** New migration files run only on this repo's local stack (`pnpm db:reset`, project `long18-portfolio`, ports 553xx). Never run `supabase link`, `login`, `db push`, `functions deploy`, or any remote/projects command; never stop other local stacks. Do not edit applied migrations. Auth provider settings (Google, GitHub) are owner steps: do not change auth config; list them in Known gaps.

## Bead

`long18_github_io-u6b.9.1` — Progression backend: visitor profile, XP rules, levels and awards (local)

## Goal

Spec: `/Users/long18/Desktop/Projects/Port/docs/features/progression/README.md` §1–§4, §7 (visitor_profile, xp_rule with 7 rules, xp_level with 6 levels, xp_award unique (user, rule, subject), game_setting with the 500/day cap; awards decided on the server; linking anonymous events on sign-in; Delete my account).
1. Migration: tables, RLS (a visitor reads/updates own profile and own awards; owner manages rules/levels/settings), seed rules/levels/settings, an `award_xp(rule, subject)` security definer function with the daily cap and uniqueness, and `delete_my_account()`.
2. `supabase/functions/award-xp/handler.ts` + `index.ts` only if the spec needs an edge function beyond the SQL function; otherwise skip and say so.
3. zod schemas in `src/content/schema/progression*.ts` for client reads.
4. pgTAP: RLS, cap, uniqueness, delete.

## Tests

pgTAP passes on the local stack; schema unit tests; `pnpm verify` passes.

## Owns

`supabase/migrations/<new>_progression.sql`, `supabase/functions/award-xp/**` (if needed), `supabase/tests/progression*.sql`, `src/content/schema/progression*.ts`, tests, `docs/features/progression/README.md` (this repo).

## Report path

`/private/tmp/claude-502/-Users-long18-Desktop-Projects-long18-github-io/467ff289-5818-487b-8e06-b68f2fbffe61/scratchpad/long18_github_io-u6b.9.1.txt` — only there, not under docs/.

## Known gaps

- None recorded yet.
