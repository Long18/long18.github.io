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

## Known gaps

- Google and GitHub auth providers are owner setup steps; not configured in this bead.
- Linking anonymous events to the account on sign-in lives in analytics (`track-client-event`).
- Profile page, HUD pill, Game Design admin, and client award toasts are not built here.
- Whether XP earned before a rule change should be recalculated is undecided (Port progression §Known gaps).
- Privacy and account-deletion confirmation copy are not written.