# Worker brief — long18_github_io-63z.12

Status: Draft

## Worker contract

- Do only the bead task named. Do not expand scope.
- Do not rethink architecture; follow `docs/foundation/architecture.md` and `CLAUDE.md`.
- Do not use thinking/reasoning mode. Execute → test → report.
- Report in exact STATUS/METRICS shape from `docs/orchestration/orchestrator-brief.md`.
- If blocked, stop and return ASK. Do not invent policy.
- Do not commit or push. Do not add packages unless the brief says so.
- Claim with `bd update <id> --claim`; close with `bd close <id>` only when acceptance passes.
- Other workers run in parallel: touch ONLY the files listed under "Owns".
- No new packages (Refine, supabase-js, react-router are installed). Read `src/admin/*` first and extend it. Files ≤ 200 lines; one public component per file; admin strings in `src/admin/admin-text.ts`. The admin never imports `src/engine`.
- Local only for any database check: this repo's stack on ports 553xx (`supabase start` / `stop`). Never touch another project's containers; never `link`, `login`, `db push`.
- Spec (read-only): `/Users/long18/Desktop/Projects/Port/docs/features/admin/README.md` §5 and the prototype `/Users/long18/Desktop/Projects/Port/prototypes/admin/sign-in.html` (look only).

## Bead

`long18_github_io-63z.12` — Admin sign-in and owner guard

## Goal

1. `src/admin/auth-provider.ts`: a Refine `AuthProvider` over the supabase client: `login({ email })` sends a magic link (`signInWithOtp` with `emailRedirectTo` = `<origin>/admin`), `logout`, `check` (session present **and** `rpc('is_owner')` true; otherwise `authenticated: false` with redirect `/admin/sign-in`, or a `not-owner` reason), `getIdentity` (email), `onError` (401/403 → logout).
2. `src/admin/sign-in-page.tsx`: email field + "Send sign-in link"; after sending shows "Check your email"; errors shown under the field.
3. `src/admin/not-owner-page.tsx`: "This account cannot use the admin" + sign out.
4. Wire into `admin-app.tsx`: `/admin/sign-in` public; every other admin route behind Refine's `Authenticated`; signed-in non-owner sees the not-owner page. Top bar shows the owner's email and Sign out.
5. `docs/operations/local-supabase.md`: how to run the admin against the local stack (`.env.local` with the local URL and anon key from `supabase status`, magic links visible in the local mail UI on port 55324, insert your user id into `private.owner` with SQL). Do not commit `.env.local`.

## Tests

`tests/admin/auth-provider.test.ts` with a stubbed supabase client: login calls `signInWithOtp` with the redirect; check → false without session; false (not-owner) with a session when `is_owner` is false; true when both; onError 401 → logout. `tests/admin/sign-in-page.test.tsx` via `renderToString` (label, button).

## Owns

`src/admin/**`, `tests/admin/**`, `docs/operations/local-supabase.md`, `docs/features/admin/README.md` (status + Known gaps).

## Report path

`/private/tmp/claude-502/-Users-long18-Desktop-Projects-long18-github-io/467ff289-5818-487b-8e06-b68f2fbffe61/scratchpad/long18_github_io-63z.12.txt` — only there, not under docs/.

## Known gaps

- None recorded yet.
