# Port parity gap list

Status: Draft

Paused 2026-11-23. The owner replaced this patch queue with a greenfield rebuild of `src/` (D32, epic `long18_github_io-kd8`). This list is history. Do not implement rows from it.

**Goal (2026-11-23):** v4 must match what Port already demonstrated in `prototypes/` and `docs/features/**` — UI/UX, behavior, assets, and models — before architecture-only polish. Bead epic: `long18_github_io-a9d`.

**Source of truth:** Port workspace on this machine (`/Users/long18/Desktop/Projects/Port`) — prototypes over v4 docs when they disagree until reconciled in [decisions.md](../decisions.md).

## P0 — Visitor cannot see v4 today

| Gap | Port expectation | v4 evidence | Bead / action |
|---|---|---|---|
| Production site | v4 experience + plain + `/admin` | `long18.github.io` still **v3**; `/admin` **404** | `long18_github_io-kyj` — **push `main`** + smoke |
| Loader → gate | Counter runs; handover to Stage 0 | Fixed locally (`experience-boot`, `fpw.9`); **uncommitted** | Commit + deploy |
| Project detail in dev | Every project page like prototype | `0lm` closed; its dev plugin was never registered and is removed | Commit |

## P1 — Experience UI/UX vs prototypes

| Area | Port reference | v4 status | Action |
|---|---|---|---|
| HUD (ruler, dock, pill, menu) | `prototypes/screens/*.html`, bead `u6b.28` | Gate/loading chrome hide (dock, ruler, top-right); opening hold size/position; `data-accepted` teardown; body `user-select` on gate (2026-11-23, `a9d.2.1`) — **fidelity review pending** | `long18_github_io-a9d.2` |
| Stages 0–5 | `prototypes/layers/10-scene/`, M0.5 | Gate **draw-demo** ring/sweep + tip; opening hint **Draw a circle · or hold** (`data-state=gate`, `data-gate=hidden`); segment-end overlays use `data-gate=shown` (2026-11-23). Opening hand uses GLB + `viewportLengthShare: 0.34` (ring slot vs Port `hand.js` 0.5) — `a9d.4.1` closed; **owner visual** vs `evidence/fidelity/gate-*-pair.png`. Fidelity prep: Stage 1 beat 0 after gate handover (`a9d.2.4`); Stage 1 **3D full-bleed** via `ensureFullCanvas` + `syncCamera`; **grade warmth** Port-aligned (`saturation: 1` until paper at 80%, D45 seep after) — **owner visual** on `stage-1-player-*-pair.png` (minor hand thickness/pose vs Port) | Per-stage fixes from `evidence/fidelity/` |
| Explore W40 | Map + grid/deck | Markers on `map.group` + Port `perPixel` (2026-11-23 `a9d.2.7`); ALL count 32 vs Port 26 (fixture); white tower shader — **owner visual** | Fidelity + device |
| Sound W42 | Beds + one-shots | Attached; tuning open | M5 `ahu` |

## P1 — Plain mode (M6)

| Gap | Port / D22 | v4 |
|---|---|---|
| 26+ project pages | Full blocks, viewer, galleries | Built + prerender; match **content + layout** to `prototypes/admin/project-editor` preview |
| Works index | Showcase / Grid / Deck | `src/plain/works/**` — compare `poulo` / Port deck spec |

## P1 — Admin vs Port §1

| Port screen | v4 |
|---|---|
| Overview, Projects, About, Story | Built |
| Insights, Game Design | **Missing** |
| Project editor + **live preview** | Form without preview |
| Reorder mode (projects) | ↑↓ only — [admin README](../features/admin/README.md) Known gaps |

## P1 — Assets and models (D24)

| Item | Port | v4 |
|---|---|---|
| Stage art / models | `prototypes/shared/art/`, CC0 hand/KayKit | **Local:** `public/art/` + `public/models/` match `asset-urls.ts` vs Port filenames (2026-11-23 inventory). Runtime still needs owner visual sign-off. |
| Project media | Real clips/GIFs in prototype | Fixture + seed; **`onj`** in progress (Storage sync) |

## P2 — After parity (owner request)

- Remove dead code and duplicate HTML shell (`prerender.mjs` ↔ `plain-html-shell.ts` merge).
- No new abstractions until fidelity pairs green.
- `pnpm verify` stays mandatory; parity proven by **screenshots + owner walk**, not tests alone.

## Verification checklist (definition of done for epic `a9d`)

1. `pnpm m3:post-push-check` pass after push.
2. `node scripts/fidelity-shots.mjs` (prep in `fidelity-v4-prepare.mjs`) — consent accept, **`passOpeningGate`** (hold Space) before ruler jumps, gate shot waits `data-state=gate`; **22** `*-pair.png` under `evidence/fidelity/` (2026-11-23 regen) — **owner review pending**.
3. Admin walk matches Port prototype table (or documented deferrals in this file).
4. `pnpm dev` — `/`, `?experience`, `/projects/<slug>/`, `/admin` (remote) smoke OK.

## Known gaps

- This file is the parity backlog SSOT until beads are split under `a9d`.
- M3 publish bead (`63z.3`) is necessary but **not sufficient** for parity.
- Warm `pnpm dev` may skip visible `HudLoader` (instant critical load); fidelity loader shot compares Port static screen to v4 first-paint counter unless cold/throttled network.