# Operations

Status: Planned

| File | Contents |
|---|---|
| [local-supabase.md](local-supabase.md) | Docker, `supabase` CLI, local start / reset / test |
| [deployment.md](deployment.md) | GitHub Pages pipeline, secrets, release gate |
| [performance.md](performance.md) | Targets and practices |
| [seo.md](seo.md) | Crawlers and shared links |
| [fidelity.md](fidelity.md) | Port versus v4 screenshot pairs (`scripts/fidelity-shots.mjs`) |

`pnpm verify` also runs repository gates under `scripts/`, including `check-i18n.mjs` for HUD and content snapshot i18n parity after `check-docs`.

## Known gaps

- Actions workflows for v4 are not written yet.
