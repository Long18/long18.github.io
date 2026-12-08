# Progression

Status: Backend local (migration + pgTAP + zod schemas); guest XP on screen; `track-client-event` awards signed-in visitors (deployed 2026-12-08, version 11). Visitors sign in by email link, Google or GitHub; § 6 is the design (D66).

Visitor accounts earn XP from consented journey events. Awards run only on the server through `public.award_xp`, called from `track-client-event` with the service role. There is no `award-xp` Edge Function; SQL is enough for this milestone.

## 1. Tables (migration `20261123130000_progression.sql`)

| Table | Role |
|---|---|
| `visitor_profile` | `xp_total`, `level`; `display_name` is `Visitor` and `avatar_url` empty (written by `award_xp`, editable by the visitor, so not shown). The name and picture shown come from the provider (D71) |
| `xp_rule` | Seven seeded rules (gate, stage, project, media, try, share, first sign-in) |
| `xp_level` | Six levels with en/vi titles |
| `xp_award` | Unique (`user_id`, `rule_key`, `subject_key`); service role writes via `award_xp` |
| `game_setting` | `daily_xp_cap` default 500 |

## 2. RPC

- `award_xp(rule_key, subject_key, user_id, event_id)` — enforces uniqueness, per-project media cap (`cap_xp` on `project_media_opened`), and daily cap; updates profile level via `private.progression_level_for_xp`.
- `delete_my_account()` — visitor-only; removes profile, awards, tracking rows when those tables exist, then deletes `auth.users`.
- `owner_visitor_identities(user_ids)` — owner-only (migration `20261208140000`); each account's email, and its name and picture from its `auth.users` metadata (`full_name`, `name`, `user_name`; `avatar_url`, `picture`), pictures only from `googleusercontent.com` and `githubusercontent.com` (D71). The admin fetches it through `fetchVisitorIdentities` (`src/admin/insights/visitor-identities.ts`).

## 3. Client schemas

Zod row schemas in `src/content/schema/progression-*.ts` for build-time or live reads of rules, levels, settings, profile, and awards.

The build-time snapshot carries `progression` (`resolveProgression` in `src/content/snapshot/resolve-progression.ts`): the enabled rules in `sort` order and the levels in order, with labels and titles in the snapshot's locale, and `daily_xp_cap` from the `default` `game_setting` row. It is `null` with no setting row (the admin preview passes none) and in a generated snapshot older than the field (`pickSnapshot`). Fixture rows: `src/content/snapshot/fixture-progression.ts`. Do not read `enabled` on the client: the snapshot holds enabled rules only, and anon RLS hides the rest anyway.

## 4. Tests

- pgTAP: `supabase/tests/progression.test.sql` (RLS, cap, uniqueness, delete), `supabase/tests/visitor_identities.test.sql` (owner only, picture host rule).
- Unit: `tests/content/snapshot-progression.test.ts` (the schemas through the snapshot), `tests/progression/guest-xp.test.ts` (the award rules), `tests/app/attach-guest-xp.test.ts` (consent and storage), `tests/hud/xp-pill.test.tsx` (pill and toast), `tests/supabase/track-client-event-xp.test.ts` (subject parity with guest XP, claims, sign-in replay), `tests/supabase/track-client-event-handler-xp.test.ts` (consent gate, reply, failure), `tests/visitor/visitor-identity.test.ts` and `tests/panels/person-avatar.test.tsx` (name, picture host rule, letter fallback), `tests/admin/visitor-identity-admin.test.tsx` (Overview rows and the visitor journey).

## 5. Visitor client

Commit `816a91a` built a first visitor client, `/sign-in/`, `/me/`, a level pill and a toast; commit `e199dc7` (the greenfield shell) deleted them. § 6.4 steps 4 and 5 rebuilt them from the D66 design.

## 6. Design: sign-in and XP (decided in D66 and D67, built)

A visitor cannot tell that an account exists or what it gives, and the only XP on screen is a counter that means nothing.

### 6.1 Principles

- XP never gates content. Every stage and page stays public; XP records what a visitor has seen and tried.
- Earn first, sign in later. A guest earns XP from the first gate; signing in keeps it. The prompt to sign in comes after the first award, never before.
- One pill in both modes: the experience HUD and `PlainHud` draw the same pill, so the plain pages carry the feature too.
- The visitor's level is theirs. The owner's level on About (years, D53) stays the owner's; the pill reads "You" with the visitor's level title.

### 6.2 Surfaces

| Surface | Guest | Signed in |
|---|---|---|
| XP pill, top right (replaces `HudXp`) | Star and the XP earned so far | Avatar with a ring filling to the next level, level title, XP |
| +XP toast under the pill | `+10 XP · Pass the gate` (rule label from data); polite live region; bursts merge into one | Same |
| Keep nudge | Once per visit, after the first award: the toast adds `Sign in to keep your XP`; dismissible; never during a hold gate | None |
| Pill opens a glass sheet (dialog) | Level bar, ways to earn (rules, ticked when done), sign-in buttons | Level bar, ways to earn, link to `/me/`, sign out |
| Dock menu | `Sign in` after Earlier versions | `Your progress` |
| `/sign-in/` (dark plain scene, `noindex`) | Email link form, whose link returns to `/me/`; Google and GitHub when `VITE_VISITOR_AUTH_*` is set; works without the experience | The account, a link to `/me/` and sign out (no redirect, D67) |
| `/me/` (dark plain scene, `noindex`) | Redirects to `/sign-in/` | The visitor's player screen: level and XP bar, quest log of awards (date, rule, XP), the rules ticked when earned, sign out, delete account |

Copy for all of it lives in `src/content` (en, vi); rule labels and level titles come from `xp_rule` and `xp_level`.

### 6.3 Data flow

- The build-time snapshot carries the enabled `xp_rule` rows, `xp_level` and the daily cap (§ 3, built), so the pill renders at first paint with no Supabase call.
- Guest XP is a pure function of the rules and the events already sent through `trackEvent` (rule, subject, `counted`, `cap_xp`, the daily cap), unit-tested against the same cases as `supabase/tests/progression.test.sql`. It is kept in `localStorage` only under Experience consent; otherwise it lasts for the visit.
- Keeping XP is server work: on `auth_signin_success`, `track-client-event` sets `user_id` on the sessions of that `visitor_id` and runs their recorded events through `award_xp`. The client never sends XP; `xp_award` uniqueness stops double counting.
- After sign-in, every tracked event that matches a rule calls `award_xp`; the function answers with the awards, and the toast shows those. The pill then reads `visitor_profile.xp_total`.
- Saving XP needs the Experience consent tier, because the awards come from journey events. The sign-in sheet says so in one line and turns Experience on only through its own explicit choice. Under Global Privacy Control the sheet explains that XP stays on this device.

### 6.4 Build order

One commit each, tests first:

1. Snapshot: rules and levels. Built.
2. Guest XP module, the real pill and the toast (experience and `PlainHud`). Built:
   - `awardsFor` and `totalXp` in `src/progression/guest-xp.ts` apply the rules as `award_xp` does: subject `once`, the `stage`, the `project_id`, or `project_id:media_id`; the daily cap by UTC day; `cap_xp` per project for `per_item` rules.
   - `onTrackEvent` in `src/analytics/track.ts` hears every event; `attachGuestXp` (`src/app/attach-guest-xp.ts`, started by `SiteRoute`) records awards in `useXpStore` (`src/store/xp-store.ts`) and keeps them under `portfolio.xp:v1` only while Experience consent is given; withdrawing consent removes the key.
   - `XpPill` and `XpToast` (`src/hud/`) draw the total and `+N XP · rule label` (`role="status"`, bursts add up, `--duration-xp-toast` reading time). `HudXp` shows the pill while the experience runs; `PlainHud` shows it in its top-right row, under the language pill below 768 px.
3. `track-client-event`: award on events, link sessions on sign-in. Built and deployed to the hosted project on 2026-12-08 (version 11):
   - `awardXpForEvents` (`supabase/functions/track-client-event/xp-awards.ts`) runs after the events are stored, only when the request carries a signed-in user and the session's `privacy_tier` is `experience`. It calls `award_xp` once per rule and subject (`xpClaims`), and the reply lists the granted awards under `awards`.
   - Linking needs no new SQL: `merge_anonymous_visitor` already sets `user_id` on the sessions and events of the visitor id. A batch holding `auth_signin_success` awards the visitor's whole recorded history (oldest first, up to 1000 events) instead of the batch.
   - A failure while awarding is logged and the reply stays 200, so the client does not resend stored events.
4. Visitor client, sign-in sheet, `/sign-in/`. Built:
   - `loadVisitorAuth` (`src/visitor/visitor-auth-api.ts`) adapts the admin's lazily loaded Supabase client (one auth session per origin) to `VisitorAuthApi`: session changes, the own `visitor_profile` row, email link, OAuth, sign-out. `visitorOAuthProviders` shows Google and GitHub only when `VITE_VISITOR_AUTH_GOOGLE` / `VITE_VISITOR_AUTH_GITHUB` are set. `ProviderButton` (`src/panels/visitor/provider-button.tsx`, `provider-button.css`) draws them to each brand's rules (D68): Google's light theme with the four-colour G, GitHub's mark in one colour, the same size.
   - `sendSignInLink` and `signInWithProvider` (`src/visitor/visitor-actions.ts`) send `auth_signin_started` (and `auth_signin_failed` on error) and mark the sign-in in `localStorage` (`portfolio.signin:v1`, one hour). Ticking "keep my XP" is the form's only way to turn Experience consent on; the box is unticked, and it is replaced by a note when Experience is already accepted or the browser sends GPC.
   - `attachVisitorSession` (`src/visitor/attach-visitor-session.ts`, started by `SiteRoute`) keeps `useVisitorStore` current, sends `auth_signin_success` once for a sign-in this device marked (the server then awards the history, step 3), and reads the profile again `PROFILE_REFRESH_MS` after each award.
   - `XpPill` is a button that opens `XpSheet` (`src/panels/visitor/`): `LevelSummary` (`levelFor` in `src/progression/level-for.ts`), `WaysToEarn` (rules ticked when earned on this device), then `SignInForm` or `VisitorAccount`. Signed in, the pill shows the level title and the profile's total, or the device's total until the server has a profile row.
   - The first award of a visit adds "Sign in to keep your XP" to a guest's toast (`portfolio.xp-nudge:v1` in `sessionStorage`).
   - `/sign-in/` and `/vi/sign-in/` (`src/plain/sign-in-page.tsx`) are dark plain pages with the form, `noindex` and left out of the sitemap. The dock menu ends with "Sign in", or "Your progress" (to `/me/`) when signed in.
   - Copy: `src/i18n/visitor-messages.ts` (`visitorText`), a catalog of its own so `messages.ts` stays under 200 lines.
5. `/me/` and account deletion. Built:
   - `/me/` and `/vi/me/` (`src/plain/me-page.tsx`) are dark plain pages, `noindex` and left out of the sitemap with `/sign-in/` (`VISITOR_ROUTES` in `src/plain/seo/visitor-routes.ts`). Prerendered empty; once the session is known a guest is sent to `/sign-in/`.
   - Signed in: `LevelSummary` from the profile's total, `QuestLog` (`src/panels/visitor/quest-log.tsx`) of the account's `xp_award` rows (`useVisitorAwards`, read again when the total moves), `WaysToEarn` ticked by those awards, `VisitorAccount`, and `DeleteAccount`.
   - Deleting takes a second choice that says what goes. `deleteVisitorAccount` (`src/visitor/visitor-actions.ts`) calls `delete_my_account`, clears the browser's session (`signOut` with `scope: 'local'`: the user no longer exists), and `forgetGuestXp` drops the device's XP (D67). The page then says the account is deleted instead of redirecting; a failure keeps everything and says so.
   - The XP sheet and `/sign-in/` link a signed-in visitor to `/me/`; the dock's "Your progress" leads there.

### 6.5 Owner decisions (D66)

- Guests earn XP; signing in keeps it.
- Entry points: the pill and a dock menu item.
- Sign-in at launch: email link, Google and GitHub. The Google and GitHub providers must be set up in Supabase Auth first.
- On sign-in, XP from every earlier visit with the same `visitor_id` is kept.

## Known gaps

- Google and GitHub auth providers are owner setup steps; enable with `VITE_VISITOR_AUTH_*` after Auth is configured remotely.
- Linking anonymous analytics events on sign-in has no SQL RPC in `20261123130000_progression.sql`; analytics owns merge via `track-client-event`.
- `/me/` was checked in tests only for the deletion path; deleting a real account was not run against a database from the page.
- An email-link account has no name or picture: the admin shows its email instead of a name, and both the admin and the account panel show its first letter (D71). The design's "avatar in the gate disc" is not built.
- Do not show `visitor_profile.avatar_url` or a `user_metadata` picture without the host check in `identityFromMetadata` or `owner_visitor_identities`: the visitor can write both, and the owner's browser would load any URL they set (D71).
- Do not read the visitor's token from the `Authorization` header only in `track-client-event`: the unload beacon cannot set headers and sends it in the body, and without it `auth_signin_success` sent as a page closes is stored as a guest's and the history award never runs (D69).
- The provider buttons fall back from Google Sans (not bundled: no licence row in `docs/assets/manifest.md`) to Roboto or the UI font; Google's guidelines name Google Sans Medium.
- Google and GitHub sign-in was not run end to end: neither provider is set up in Supabase Auth, locally or hosted.
- Owner setup before sign-in works on the live site: Supabase Auth's redirect URLs must allow every site path (the email link returns to the page it was asked from, else to the Site URL), and the default Supabase mailer sends only a few emails an hour, so a custom SMTP is needed for real use. Google and GitHub need their providers configured and `VITE_VISITOR_AUTH_*` set in the Pages build, which this change does not touch.
- The toast of a signed-in visitor still shows the device's count of each award, not the server's `awards` reply (the journey tracker does not hand that reply on); the two differ only at the daily or media caps.
- The public site and `/admin` share one Supabase session: signing in to either signs in to both.
- Do not style the sheet with the Dialog primitive's Tailwind classes: the public pages load no Tailwind, so `xp-sheet.css` places the sheet and its overlay (`:has(+ .xp-sheet)`, which leaves the admin's dialogs alone).
- Sign-in was checked against the local stack (email link through its mail catcher, sign-in, the pill and menu switching, sign-out); the server replay was not, as the local stack has no edge runtime.
- The ink plain pages (Works, project pages) have no XP pill, so XP earned there (opening and trying projects) shows only on the next page that draws one.
- `useProjectMediaTracking` (`src/plain/project/use-project-media-tracking.ts`) sends `project_media_opened` (open a picture in the viewer) and `project_embed_played` (press play on an embed) with the project slug and the frame's `data-media-id`, the subjects of the media and "Try it" rules. Do not use the media row's `project_id` there: it is the project's UUID, and "Try it" counted per slug by links would then count the same project twice.
- Nothing sends `project_shared`: the site has no share control, so the "Share it" rule (hosted `xp_rule`) can never award while it stays enabled.
- The experience pill after the gate was not seen in the browser (the gate needs a drawn circle); the plain pill was, at 1280 px and 375 px.
- Do not load stored awards before hydration: the prerendered pill reads 0 and React would warn on the mismatch. `attachGuestXp` runs from an effect.
- The deployed function was smoke-tested as a guest (reply carries `awards`); an award to a real signed-in account on the hosted project has not been seen yet.
- Replayed history counts toward today's daily cap, so a long guest history keeps at most `daily_xp_cap` XP on the day of sign-in.
- Do not read `xp_rule` with the service client in the function: a local stack grants it to `anon` and `authenticated` only, so the read fails there. `loadXpRules` uses the anon key (the rules are public).
- Do not award on `privacy_tier` other than `experience`: anonymous telemetry sends the access token of a signed-in visitor too, and that visitor declined Experience tracking.
- The local stack has no edge runtime, so every local `track-client-event` call answers 500; the function's three database calls were run against the local database instead.
- Game Design admin editors for rules and levels are placeholders.
- Visitor `visitor_profile` rows are created on the server when XP is first awarded; until then `/me/` and the pill show level 1 with 0 XP (the pill counts the device's XP).
- Whether XP earned before a rule change should be recalculated is undecided (Port progression §Known gaps).
- The privacy policy is `/privacy/` (D70); it describes sign-in, account linking and deletion.