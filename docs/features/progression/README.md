# Progression

Status: Backend local (migration + pgTAP + zod schemas); UI and Edge wiring follow in later beads.

Visitor accounts earn XP from consented journey events. Awards run only on the server through `public.award_xp` (called from `track-client-event` with the service role). There is no `award-xp` Edge Function; SQL is enough for this milestone.

## 1. Tables (migration `20261123130000_progression.sql`)

| Table | Role |
|---|---|
| `visitor_profile` | Signed-in visitor name, avatar, `xp_total`, `level` |
| `xp_rule` | Seven seeded rules (gate, stage, project, media, try, share, first sign-in) |
| `xp_level` | Six levels with en/vi titles |
| `xp_award` | Unique (`user_id`, `rule_key`, `subject_key`); service role writes via `award_xp` |
| `game_setting` | `daily_xp_cap` default 500 |

## 2. RPC

- `award_xp(rule_key, subject_key, user_id, event_id)` — enforces uniqueness, per-project media cap (`cap_xp` on `project_media_opened`), and daily cap; updates profile level via `private.progression_level_for_xp`.
- `delete_my_account()` — visitor-only; removes profile, awards, tracking rows when those tables exist, then deletes `auth.users`.

## 3. Client schemas

Zod row schemas in `src/content/schema/progression-*.ts` for build-time or live reads of rules, levels, settings, profile, and awards.

## 4. Tests

- pgTAP: `supabase/tests/progression.test.sql` (RLS, cap, uniqueness, delete).
- Unit: `tests/content/progression-schema.test.ts`.

## 5. Visitor client (plain)

- `src/visitor/load-visitor-client.ts` lazy-loads `@supabase/supabase-js` so the main entry chunk stays free of the admin graph (`scripts/check-admin-split.mjs`).
- `createVisitorClient` handles magic-link and OAuth sign-in (OAuth buttons only when `VITE_VISITOR_AUTH_GOOGLE` / `VITE_VISITOR_AUTH_GITHUB` are set), sign-out, `delete_my_account` RPC, profile/rules/awards reads, and dispatches `portfolio:visitor` for the HUD pill bead.
- `awardXp` in `src/visitor/award.ts` calls `award_xp(rule, subject)`; production awards still run on the service role from `track-client-event` (authenticated clients cannot execute that RPC today).
- Plain routes `/sign-in/` and `/me/` (`/vi/…`) pre-render shells in `src/plain/visitor/*-page.tsx` and hydrate through `enhanceVisitorPages`. `/me/` is `noindex` via `plainRouteRobots`.

## Known gaps

- Google and GitHub auth providers are owner setup steps; enable with `VITE_VISITOR_AUTH_*` after Auth is configured remotely.
- Linking anonymous analytics events on sign-in has no SQL RPC in `20261123130000_progression.sql`; analytics owns merge via `track-client-event`.
- HUD pill, Game Design admin, and live award toasts are separate beads (`u6b.9.3`).
- Visitor `visitor_profile` rows are created on the server when XP is first awarded; until then the profile page shows auth metadata with level 1 and 0 XP.
- Whether XP earned before a rule change should be recalculated is undecided (Port progression §Known gaps).
- Privacy and account-deletion confirmation copy are not written.