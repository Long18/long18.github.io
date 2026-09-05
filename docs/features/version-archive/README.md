# Version archive

Status: In progress

Earlier site generations are served from `public/archive/` without duplicating root `public/` assets.

## 1. Scope

- **v3 (Next.js static export):** Built from commit `adb8e27` with `basePath: /archive/v3`, output copied to `public/archive/v3/`.
- **Excluded from archive copy:** Top-level `out/` entries that already live at the site root (`public/assets`, `Games`, `v1.0`, `v2.0`, `favicon.ico`, `manifest.json`, `my-avatar.png`, `sw.js`, `.nojekyll`).
- **Legacy app source** under tracked `src/` (Next App Router tree) is removed from the v4 repo; v4 scaffold files under `src/` remain untracked until committed by other beads.

## 2. Source folders

| Generation | Path | Notes |
|------------|------|--------|
| v3 | `public/archive/v3/` | `_next/`, locale routes, `budget/`, `v3.0/` HTML export |

See `docs/foundation/project-structure.md` for the full tree.

## Known gaps

- v1/v2 remain at `public/v1.0` and `public/v2.0` only; no separate archive build bead yet.
- Archive routes are not linked from the v4 shell until navigation beads land.
- No dedicated CI check that archive URLs resolve under GitHub Pages `base` path.