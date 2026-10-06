# Greenfield salvage inventory

Status: Draft

Taken 2026-11-23 against Port `docs/operations/greenfield-rebuild.md` §3. Port stays read-only. Nothing in `src/` was deleted in this pass. The next code bead hollows `src/` and restores the M1 skeleton from [project-structure.md](../foundation/project-structure.md).

## 1. Keep

| Path | Why it stays |
|---|---|
| `CLAUDE.md`, `DESIGN.md`, `AGENTS.md` (symlink) | Rules and the one-page design contract |
| `docs/` | Plans copied from Port. Status lines must say the current HUD is not accepted |
| `public/archive/**` | v1–v3. Do not edit |
| `.github/workflows/verify.yml`, `.github/workflows/pages.yml` | GitHub Pages and the verify gate (D12) |
| `package.json` script `verify` | Keep the gate; retarget it only if the hollow tree cannot satisfy it |
| `src/styles/tokens.css` names | Same names as Port `prototypes/shared/tokens.css`: `ink`, `ink-raised`, `paper`, `paper-sunk`, `accent`, `accent-soft`, `accent-strong`, `on-accent`, `signal`, `focus`, `ink-muted`, `line`, `line-strong`, `wash`, `font-display`, `font-ui`, `font-label`. M1 re-seeds the file from the prototype `@theme` block |
| `tests/architecture.test.ts` | Folder layout plus core import purity |
| `eslint.config.js` rule `no-restricted-imports` on `src/engine/core/**` | Rejects `react`, `three`, `howler`, and DOM globals |
| `supabase/migrations/20261122144443_content.sql` | Tables match Port content-model §1: `profile`, `experience`, `education`, `skill`, `category`, `project`, `stage_content`, `site_text` |
| `supabase/migrations/20261123120000_project_sections.sql` | `project_section`, `project_block`, `project_media` match content-model §1 |

## 2. Rewrite

These trees are the wrong reference. Wave `long18_github_io-kd8.3` removes them from the working `src/` and does not port their layout. Recover bytes from the pre-greenfield tag if a later audit needs them.

| Path | Files | Why it goes |
|---|---|---|
| `src/hud/` | 50 | Owner: layout does not match `prototypes/layers/20-hud` |
| `src/panels/` | 40 | Extra chrome, not the HUD control table |
| `src/engine/stages/` | 118 | Stage art before M2 fidelity |
| `src/engine/render/` | 68 | Not part of M1 |
| `src/engine/core/` | 29 | Replace with an empty scroll and snapshot (`long18_github_io-kd8.4`). Purity tests stay |
| `src/admin/` | 148 | M3. Rebuild the shell to the paper app and the top pill (D53), not this tree |
| `src/plain/` | 95 | After M3 |
| `src/content/` | 32 | Do not merge into the M1 skeleton. Re-audit against the content model at M3 |
| `src/session/`, `src/visitor/` | — | Absent from `project-structure.md` |
| `src/visit-track/` | 20 | Not M1. Paths stay ad-blocker-safe if the feature returns |
| `src/store/` | 3 | New snapshot store with the empty core |
| HUD, panel, stage, session, visitor, and experience e2e tests | — | They lock the current UX |

`src/lib/utils.ts` is only the shadcn `cn` helper. It may return with the M1 primitives. It is not a reason to keep the HUD.

## 3. Hold

| Item | Waiting on |
|---|---|
| `supabase/migrations/20261123130000_progression.sql` | Named from the progression feature, not content-model §1. Local only (D28) |
| `supabase/migrations/20261123140000_tracking.sql` | Analytics, not content-model §1 |
| `scripts/build-content-snapshot.mjs` | Keep the file on disk. M3 decides whether the script still matches the snapshot contract |
| Remote Supabase rows | Owner chooses reapply versus keep. Do not push migrations from this reset |
| Git tag `pre-greenfield-20261123` and branch `greenfield/reset` | Created locally on 2026-11-23. Not pushed. No force-push of `main` |

## 4. File counts outside the wipe

`src/components` 10, `src/i18n` 6, `src/styles` 17. Components and i18n strings are not the M1 skeleton. Token CSS is the styles file that M1 re-seeds; other style files under `src/styles/` leave with the HUD.

## 5. Verify while M3 is gone

`pnpm build` runs `scripts/spa-fallback.mjs` and then `scripts/prerender.mjs`. `pnpm verify` runs `check-prerender`. `check-i18n` stays off until the JSON catalogs return. `check-admin-split` still rejects Refine and Supabase in the public entry.

## Known gaps

- Pixel diff against `prototypes/screens/story.html` is still manual.
- `docs/operations/remaining-beads.md` and `docs/operations/port-parity-gap.md` describe the pre-greenfield queue. They stay as history. Execution follows epic `long18_github_io-kd8`.
- Prerender and the i18n catalog check are off until M3.
