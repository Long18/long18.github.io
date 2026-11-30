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
| v1 | `public/archive/v1/` | Legacy HTML export; `noindex`, back link to `/` |
| v2 | `public/archive/v2/` | Legacy HTML export; `noindex`, back link to `/` |
| v3 | `public/archive/v3/` | `_next/`, locale routes, `budget/`, `v3.0/` HTML export |

Redirects: `public/v1.0/index.html` and `public/v2.0/index.html` meta-refresh to `/archive/v1/` and `/archive/v2/`.

See `docs/foundation/project-structure.md` for the full tree.

## 3. Personal data from the snapshot (D46)

The archives keep their original files in `public/archive/**`; nothing edits them. After `prerender`, `pnpm build` runs `scripts/archive-profile.mjs`, which reads the English profile of the content snapshot the build used and rewrites the old literals in the `dist` copies (`dist/archive/**`, `dist/v1.0`, `dist/v2.0`).

- The old spelling → profile field map is `scripts/lib/archive-profile-map.mjs`: full name (both spellings), email, phone (spaced, compact, v1's `tel:` without `+`), birthday (`June 18, 2000` and ISO), the profile location only (v3's job entries keep theirs), and the GitHub, LinkedIn, Facebook and Twitter profile URLs (project URLs under them stay).
- `scripts/lib/archive-substitute.mjs` escapes each value for where it sits: HTML text and attributes, JS string literals in v3's chunks (including `JSON.parse('…')` data and minified `\xNN` spellings), the JSON inside v3's inline `__next_f` scripts, and the RSC `.txt` payloads. Tests: `tests/archive/archive-substitute.test.ts`.
- A null or empty profile field keeps the archived value.
- `scripts/check-archive.mjs` (in `pnpm verify`) recomputes every archive file from its `public/` source and fails when `dist` differs.
- Checked 2026-12-03 with a profile full of quotes, apostrophes and `&`: `/archive/v1/`, `/archive/v2/`, `/archive/v3/` (and `en/`, `vi/`, `budget/`) under `vite preview` in Chrome showed the new values and no console errors (the original archives also showed none).
- Do not replace a literal in v3's server HTML without its JS chunk: React's hydration then throws text mismatch errors (#418, #425).

## Known gaps

- v1/v2 assets still reference site-root paths from the original deploy; full path rewrites are not done yet.
- Archive routes are not linked from the v4 shell until navigation beads land.
- No dedicated CI check that archive URLs resolve under GitHub Pages `base` path.
- The display name `William`, v1's masked phone text `(+84) 918 399 xxx`, v3's `Long Nguyễn` (Vietnamese hero), `Ho Chi Minh City, Vietnam` and `@long18dev` are not mapped and stay as archived.
- The archive check in a browser is a one-off script, not part of `pnpm test:a11y`.