# Operations

Status: Planned

| File | Contents |
|---|---|
| [local-supabase.md](local-supabase.md) | Docker, `supabase` CLI, local start / reset / test |
| [deployment.md](deployment.md) | GitHub Pages pipeline, secrets, release gate |
| [performance.md](performance.md) | Targets and practices |
| [seo.md](seo.md) | Crawlers and shared links |
| [fidelity.md](fidelity.md) | Owner-review shots of each stage (`scripts/fidelity-shots.mjs`) |
| [m3-owner-runbook.md](m3-owner-runbook.md) | Owner steps to close M3 beads `63z.1`–`63z.3` |
| [remaining-beads.md](remaining-beads.md) | Open beads (M3/M5 owner gates) and smoke commands |
| [port-parity-gap.md](port-parity-gap.md) | Port demo parity backlog (epic `a9d`, paused) |
| [greenfield-salvage.md](greenfield-salvage.md) | Keep / rewrite / hold for the `src/` rebuild (epic `kd8`) |

`pnpm verify` also runs repository gates under `scripts/`, including `check-prerender` after the build. `check-i18n` stays off until the JSON catalogs return.

## Known gaps

- Actions workflows for v4 are not written yet.
