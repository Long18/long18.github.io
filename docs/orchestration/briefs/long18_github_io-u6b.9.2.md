# Worker brief — long18_github_io-u6b.9.2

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
- Other workers run at the same time (HUD pill: `src/hud/**`, `src/plain/plain-layout.tsx` (header pill)). Touch only what you own. If `pnpm verify` fails only in files you do not own, wait 60 s, rerun once, then report naming them.
- Run `pnpm verify` with a watchdog: `perl -e 'alarm 600; exec @ARGV' pnpm verify`. Lint fails on any warning.
- Specs are in `/Users/long18/Desktop/Projects/Port` (read-only). This repo re-implements them clean and structured: one public thing per file, files under 200 lines, no hardcoded user-facing text, `src/engine/core/**` imports nothing outside core.
- Icons: reuse the app's existing icon (`public/favicon.ico`) if one is ever needed; never draw new ones.
- **Do not touch another session's uncommitted files**: `src/plain/project/**`, `src/plain/project-page.tsx`, `src/plain/contact/**`, `src/plain/contact-page.tsx`, `src/panels/contact/**`, `src/admin/**`, `src/components/ui/**`, `src/lib/**`, `src/engine/camera/**`, `src/engine/render/scene-director*`, `src/panels/stage-panel*`, `src/styles/base.css`, `src/styles/project-page*`, `src/styles/subject-slot.css`, `supabase/seed.sql`, and their i18n keys (`contact.*`, `plain.project.*`, admin). If verify fails only because of them, report it; never revert them.
- i18n: add only keys with your prefix; never reorder or reformat others. Icons from `runeicons-react` (D26). No new packages.
- Backend is the local progression migration (`supabase/migrations/20261123130000_progression.sql`: `visitor_profile`, `award_xp(rule, subject)`, `delete_my_account()`, levels/rules). Supabase client via the existing admin pattern (`src/admin/...` is read-only for you — copy the pattern, do not import admin code into the public bundle; `scripts/check-admin-split.mjs` must still pass). Auth: emailed link works locally; Google/GitHub are owner settings — show their buttons only when an env flag says the provider is enabled.

## Bead

`long18_github_io-u6b.9.2` — Visitor sign-in, /me profile and Delete my account

## Goal

Spec: `/Users/long18/Desktop/Projects/Port/docs/features/progression/README.md` §1, §5 (sign-in with emailed link, Google, GitHub; `/me` profile; linking anonymous events on sign-in; Delete my account), prototypes `/Users/long18/Desktop/Projects/Port/prototypes/plain/sign-in.html`, `profile.html`, `/Users/long18/Desktop/Projects/Port/prototypes/shared/visitor.js`.
1. `src/visitor/visitor-client.ts` (lazy-loaded so the public entry chunk does not grow by the Supabase client; check the bundle in NOTES): session, sign-in by email link, sign-out, read own profile and awards, delete account.
2. Plain routes `/sign-in/` and `/me/` (and `/vi/…`) in `src/plain/routes.ts` + pages `src/plain/visitor/sign-in-page.tsx`, `me-page.tsx`; pre-rendered shells that hydrate the visitor part client-side; `noindex` on `/me/`.
3. On sign-in, link the anonymous analytics visitor id to the profile (call the backend function if the migration has one; else note the gap).
4. `src/visitor/award.ts`: `awardXp(rule, subject)` calling the RPC, used later by the HUD toast.

## Tests

Unit tests with a fake client: sign-in states, profile render both locales, delete confirm flow, award call shape; prerender includes the two routes; `pnpm verify` passes; `perl -e 'alarm 420; exec @ARGV' pnpm test:a11y` passes.

## Owns

`src/visitor/**`, `src/plain/routes.ts`, `src/plain/visitor/**`, `src/plain/plain-page-list.ts` (route list only), `src/i18n/*.json` (`visitor.*`), tests, `docs/features/progression/README.md` (client section).

## Report path

`/private/tmp/claude-502/-Users-long18-Desktop-Projects-long18-github-io/467ff289-5818-487b-8e06-b68f2fbffe61/scratchpad/long18_github_io-u6b.9.2.txt` — only there, not under docs/.

## Known gaps

- None recorded yet.
