# Worker brief — long18_github_io-shk.7

Status: Draft

Read [admin-port-contract.md](admin-port-contract.md) first.

## Goal

Local Supabase has sample visitors so Insights, Game Design Players and the Overview's Visitors half can be compared with Port. Local only: nothing here reaches a remote project.

## What to build

- `scripts/seed-local-visitors.mjs`: connects to the LOCAL database only (URL from `supabase status -o json`, refuse to run if the host is not 127.0.0.1/localhost), and inserts, idempotently (fixed UUIDs, `ON CONFLICT DO NOTHING`):
  - about 12 auth users for signed-in visitors (via the local auth admin API with the local service role key from `supabase status`, never a hosted key) with `visitor_profile` rows: the names, levels and XP in Port `/Users/long18/Desktop/Projects/Port/prototypes/admin/game-design.html?tab=players`;
  - `user_tracking_sessions` and `user_tracking_events` across the last 30 days, mixing anonymous and signed-in visitors, sources/campaigns from Port `insights.html` (direct, facebook, github, linkedin, zalo, x; launch_v4, project_share, cv_link), event names from the event allowlist (`scripts/generate-event-allowlist.mjs` output), `page_path` values for real project slugs from the `project` table;
  - `user_attributions` first/last touch rows; `xp_award` rows that agree with each profile's `xp_total`.
- `pnpm db:seed-visitors` script entry in `package.json`.
- `docs/operations/local-supabase.md`: one line on the command.

Do not edit `supabase/seed.sql` or any migration. Do not run `supabase db reset`, `link`, `login`, `db push` or any `projects` command.

## Files you own

`scripts/seed-local-visitors.mjs`, `package.json` (scripts entry only), `docs/operations/local-supabase.md`.

## Check

Run it twice (second run inserts nothing). Then `node scripts/admin-fidelity-shots.mjs insights-journeys game-players` shows rows in v4. `pnpm db:test` still passes (`tracking_rls` test 4 already fails on local rows; report its state before and after).

## Known gaps

- None yet.
