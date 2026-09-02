# M1 inventory — this repo vs Port

Status: Draft

Date: 2026-11-22

| Item | Port | This repo | Gap |
|---|---|---|---|
| `CLAUDE.md` / `AGENTS.md` | `templates/CLAUDE.md` | Present (symlink AGENTS→CLAUDE) | Keep aligned; do not re-seed wholesale unless drift |
| `DESIGN.md` | `templates/DESIGN.md` | Present | OK |
| Docs tree | `docs/**` | Present (foundation, features, ops, decisions, roadmap) | OK shape |
| Host decision | Port D32 Vercel | D12/D13 GitHub Pages + Actions publish | Port D32 superseded here |
| Deployment doc | Port ops (Vercel-era) | `docs/operations/deployment.md` = GitHub | Workflow YAML still a known gap |
| Beads M1 epic | n/a | `long18_github_io-fpw` + children | Ready for dispatch |
| Commit skill | templates / skills | `.agents/skills/commit` | OK |
| `package.json` | Vite/pnpm target | Still legacy Next 14 + npm lock | Bead `p1h.1` |
| Vite entry / `src/engine` | Target tree | Absent (legacy Next `src/`) | Beads `fpw.1`–`fpw.3` |
| Tokens | `prototypes/shared/tokens.css` | Not yet in `src/styles/` | Bead `fpw.2` |
| GH Actions verify + Pages | — | `.github/workflows` has `deploy.yml` / `static.yml` (legacy?) | Bead `fpw.4` to align with v4 |
| Archive legacy | — | Not under `public/archive/` yet | Bead `fpw.5` |

## First independent workers (suggested wave)

1. `long18_github_io-p1h.1` — pnpm toolchain + verify stubs  
2. `long18_github_io-fpw.1` — folder tree + eslint boundaries (serialize after or with care vs p1h.1 if both touch package/eslint)  
3. Docs-only polish already done for host; do not re-dispatch.

## Known gaps

- None recorded yet.
