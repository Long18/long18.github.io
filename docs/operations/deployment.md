# Deployment

Status: Planned

## 1. Host

GitHub Pages, built by GitHub Actions from this repository (D12). Supabase is not a host.

## 2. Pipeline

### Verify (`.github/workflows/verify.yml`)

Runs on every pull request and on push to `main`: checkout, pnpm (version from `packageManager` in `package.json`), Node LTS, `pnpm install --frozen-lockfile`, then `pnpm verify`.

### Pages (`.github/workflows/pages.yml`)

Runs on push to `main`, `workflow_dispatch`, and `repository_dispatch` with type `publish`. It is the only Pages workflow; the legacy Next workflows `deploy.yml` and `static.yml` were removed when the v3 site moved to `public/archive/v3/` (owner approved 2026-11-22). After install: build-time content snapshot (M3 step not wired yet), `pnpm build`, upload `dist` with `actions/upload-pages-artifact`, deploy with `actions/deploy-pages` to the `github-pages` environment.

### End-to-end

1. Changes on `main` or open PRs must pass verify.
2. A manual or publish dispatch runs the Pages workflow.
3. On success: fetch published content into the locale snapshot, build the static site, pre-render plain pages.
4. Deploy to GitHub Pages. Hashed assets cache long; HTML does not.
5. "Publish site" in the admin calls a Supabase Edge Function that checks the owner and triggers the Actions workflow. The trigger credential is a function secret only (D13).

## 3. Secrets

| Name | Used by | Kept in |
|---|---|---|
| `VITE_SUPABASE_URL` | Build and browser | Public by design; injected at build |
| `VITE_SUPABASE_ANON_KEY` | Build and browser | Public by design; injected at build |
| `SUPABASE_SERVICE_ROLE_KEY` | Build only if needed for previews | Actions secret; never under a browser-exposed prefix |
| `GITHUB_DISPATCH_TOKEN` | `publish` Edge Function only | Supabase function secret |

An environment check fails the build when a required variable is missing, mistyped, or when a service-role key would be exposed to the browser.

## 4. Before first release

- Confirm the `github.io` address / custom domain.
- Check with scripts off and with WebGL disabled.
- Complete a launch checklist where every line names its evidence.

## Known gaps

- M3 content snapshot step in `pages.yml` is a placeholder only.
- Rollback procedure not written.
- Kill switch shipped at `public/sw.js`; delete that file after old installs expire.
- Supabase project ref not supplied yet; no project is linked and no client package is installed.
