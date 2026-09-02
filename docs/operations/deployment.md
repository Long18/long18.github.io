# Deployment

Status: Planned

## 1. Host

GitHub Pages, built by GitHub Actions from this repository (D12). Supabase is not a host.

## 2. Pipeline

1. Push to `main` (or a publish-triggered workflow).
2. CI runs `pnpm verify`.
3. On success: fetch published content into the locale snapshot, build the static site, pre-render plain pages.
4. Deploy to GitHub Pages. Hashed assets cache long; HTML does not.
5. "Publish site" in the admin calls a Supabase Edge Function that checks the owner and triggers the Actions workflow. The trigger credential is a function secret only (D13).

## 3. Secrets

| Secret | Used by | Kept in |
|---|---|---|
| Supabase URL and anonymous key | Build and browser | Public by design; injected at build |
| Supabase service-role key | Build only if needed for previews | Actions secret; never under a browser-exposed prefix |
| GitHub publish trigger | `publish` Edge Function only | Supabase function secret |
| Contact-form key | Form provider | Actions or provider public key |

An environment check fails the build when a required variable is missing, mistyped, or when a service-role key would be exposed to the browser.

## 4. Before first release

- Archive earlier generations under `public/archive/`.
- Confirm the `github.io` address / custom domain.
- Check with scripts off and with WebGL disabled.
- Complete a launch checklist where every line names its evidence.

## Known gaps

- Workflow YAML not written.
- Rollback procedure not written.
- Canonical variable name list not written.
