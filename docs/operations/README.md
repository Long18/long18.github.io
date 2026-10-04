# Operations

Status: Planned

| File | Contents |
|---|---|
| [local-supabase.md](local-supabase.md) | Docker, `supabase` CLI, local start / reset / test |
| [deployment.md](deployment.md) | GitHub Pages pipeline, secrets, release gate |
| [performance.md](performance.md) | Targets and practices |
| [seo.md](seo.md) | Crawlers and shared links |
| [fidelity.md](fidelity.md) | Port versus v4 screenshot pairs (`scripts/fidelity-shots.mjs`) |
| [m3-owner-runbook.md](m3-owner-runbook.md) | Owner steps to close M3 beads `63z.1`–`63z.3` |
| [remaining-beads.md](remaining-beads.md) | Six open beads (M3/M5 owner gates) and smoke commands |

`pnpm verify` also runs repository gates under `scripts/`, including `check-i18n.mjs` for HUD and content snapshot i18n parity after `check-docs`.

## Known gaps

- Actions workflows for v4 are not written yet.
