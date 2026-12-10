# Deployment

Status: Planned

## 1. Host

GitHub Pages, built by GitHub Actions from this repository (D12). Supabase is not a host.

## 2. Pipeline

### Verify (`.github/workflows/verify.yml`)

Runs on every pull request and on push to `main`: checkout, pnpm (version from `packageManager` in `package.json`), Node LTS, `pnpm install --frozen-lockfile`, then `pnpm verify`.

### Pages (`.github/workflows/pages.yml`)

Runs on push to `main`, `workflow_dispatch`, and `repository_dispatch` with type `publish`. It is the only Pages workflow; the legacy Next workflows `deploy.yml` and `static.yml` were removed when the v3 site moved to `public/archive/v3/` (owner approved 2026-11-22). After install: build-time content snapshot (`pnpm content:snapshot`), `pnpm build`, upload `dist` with `actions/upload-pages-artifact`, deploy with `actions/deploy-pages` to the `github-pages` environment.

### End-to-end

1. Changes on `main` or open PRs must pass verify.
2. A manual or publish dispatch runs the Pages workflow.
3. On success: fetch published content into the locale snapshot, build the static site, pre-render plain pages.
4. Deploy to GitHub Pages. Hashed assets cache long; HTML does not.
5. "Publish site" in the admin POSTs to the Supabase Edge Function `publish-workflow` (`supabase/functions/publish-workflow/`). It requires a signed-in owner (`public.is_owner()`), then calls GitHub `POST /repos/{owner}/{repo}/dispatches` with `event_type: publish` (see `.github/workflows/pages.yml`). `GITHUB_DISPATCH_TOKEN` is a function secret only; the handler never returns it in a response (D13). On success the function responds `202` with `{ requestedAt }`.

## 3. Secrets

| Name | Used by | Kept in |
|---|---|---|
| `VITE_SUPABASE_URL` | Build and browser | Public by design; injected at build |
| `VITE_SUPABASE_ANON_KEY` | Build and browser | Public by design; injected at build |
| `VITE_EMAILJS_SERVICE_ID` | Build and browser (contact form) | Public by design; injected at build; defaults match legacy portfolio if unset |
| `VITE_EMAILJS_TEMPLATE_ID` | Build and browser (contact form) | Public by design; injected at build; defaults match legacy portfolio if unset |
| `VITE_EMAILJS_PUBLIC_KEY` | Build and browser (contact form) | Public by design; injected at build; defaults match legacy portfolio if unset |
| `SUPABASE_SERVICE_ROLE_KEY` | Build only if needed for previews | Actions secret; never under a browser-exposed prefix |
| `GITHUB_DISPATCH_TOKEN` | `publish` Edge Function only | Supabase function secret |

An environment check fails the build when a required variable is missing, mistyped, or when a service-role key would be exposed to the browser.

## 4a. Edge Functions

| Function | Deploy | `verify_jwt` |
|---|---|---|
| `track-client-event` | `supabase functions deploy track-client-event --no-verify-jwt` | off: anonymous visitors post without a JWT; `sendBeacon` cannot send headers |
| `publish-workflow` | `supabase functions deploy publish-workflow` | on |
| `media` | `supabase functions deploy media --no-verify-jwt` | off: `POST /purge` (cron secret or owner) and `POST /share` (public token; D83) |

- Do not deploy `track-client-event` with JWT verification on: every anonymous visitor gets 401 and only signed-in sessions are recorded.
- Do not deploy the retired `media-purge` / `media-share` slugs: callers and Vault use `/functions/v1/media/purge` and `/functions/v1/media/share`.
- Do not import a name in `index.ts` that `handler.ts` does not export: the worker fails at boot and every request returns 503 (`tests/supabase/track-client-event-exports.test.ts`).

## 4. Before first release

- Confirm the `github.io` address / custom domain.
- Check with scripts off and with WebGL disabled.
- Complete a launch checklist where every line names its evidence.

## Known gaps

- The `publish-workflow` Edge Function is implemented for local `supabase functions serve` and documented in [local-supabase.md](local-supabase.md); the owner must set `GITHUB_DISPATCH_TOKEN` (and `GITHUB_API_URL`, `GITHUB_REPOSITORY` if different from defaults) as function secrets on the hosted Supabase project before production publish works.
- `pages.yml` runs `pnpm content:snapshot` with the `VITE_SUPABASE_URL` / `VITE_SUPABASE_ANON_KEY` Actions secrets; until the owner sets them, a deploy ships the fixture content (the log says `source=fixture`).
- Rollback procedure not written.
- The remote project's Auth settings must allow `https://long18.github.io/admin/` as a redirect URL before the admin sign-in works in production (owner action).
- Kill switch shipped at `public/sw.js`; delete that file after old installs expire.
- Supabase project ref is `puoxwtvjchihwjgnstpg`. Remote schema applied 2026-11-23 (MCP): content, RLS, project sections, progression, tracking, `publish-workflow` Edge Function v2. Portfolio content lives in hosted Supabase (D86); `supabase/seed.sql` is local fixture only. Spot-check historically: 1 profile, 32 projects, 32 skills, 39 `site_text`.
