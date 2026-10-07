# Worker brief — long18_github_io-758

Status: Done

## Contract

- Do only this bead. Do not commit or push. Do not run `supabase link`, `supabase login`, `supabase db push`, or any command that talks to a remote project.
- Do not delete rows. Do not send a magic link from the new button.
- Do not put a service role key in any `VITE_` variable or in client source.
- You may edit: `src/admin/sign-in-page.tsx`, `src/admin/admin-text.ts`, `src/admin/admin-signin.css`, a new `src/admin/local-supabase-url.ts`, a new `vite-local-owner-plugin.mjs`, `vite.config.ts` (register the plugin only), `docs/operations/local-supabase.md`, and one unit test for the URL check.
- Do not edit `src/engine`, `src/plain`, or `src/app`.

## Goal

`/admin/sign-in` only calls `signInWithOtp`. On the local stack that mail sits in Mailpit and the owner sees nothing. Add a second button that signs in without sending mail, and only when the configured API host is loopback.

## Behaviour

- `isLocalSupabaseUrl(url)` is true only for `http://127.0.0.1` and `http://localhost` (any port). Everything else, including the hosted project, is false.
- The button is rendered only when `isLocalSupabaseUrl(import.meta.env.VITE_SUPABASE_URL)` is true. Label from `admin-text.ts`, English: "Sign in on this machine".
- The button POSTs to same-origin `/__local-owner-session` and, on `{ access_token, refresh_token }`, calls `supabase.auth.setSession`. Then the existing owner check still applies. Do not insert into `private.owner`.
- The Vite plugin is registered only for `serve`. It returns 404 unless `process.env.VITE_SUPABASE_URL` is loopback. It reads `process.env.SUPABASE_SERVICE_ROLE_KEY` and `process.env.LOCAL_OWNER_EMAIL` from the server env (`.env.local` is already loaded by Vite; do not commit that file).
- Server steps, no email: `POST {url}/auth/v1/admin/generate_link` with `Authorization: Bearer <service role>`, body `{ "type": "magiclink", "email": "<LOCAL_OWNER_EMAIL>" }`. Then `POST {url}/auth/v1/verify` with `{ "type": "magiclink", "token_hash": "<hashed_token>" }`. Return the session tokens to the browser. If either env var is missing, respond 400 with a short message naming the missing variable.
- The existing "Send sign-in link" form stays for every host.

## Check

Unit-test `isLocalSupabaseUrl` (loopback true, hosted URL false). Do not run `pnpm verify`. Do not call the live auth API.

## Known gaps

- The button needs `SUPABASE_SERVICE_ROLE_KEY` and `LOCAL_OWNER_EMAIL` in `.env.local`. Those were not set when the brief was written.
