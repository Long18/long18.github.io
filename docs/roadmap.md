# Roadmap

Status: Planned

Milestones for portfolio v4. Each milestone ends with its feature documents updated and, when useful, a lesson under [learning/](learning/README.md).

## 1. Milestones

| # | Milestone | Delivers | Done when |
|---|---|---|---|
| M0 | Governance | Rules, docs skeleton, beads, check scripts, agent skills | `node scripts/check-docs.mjs` passes; owner can paste orchestrator brief |
| M1 | Scaffold and minimal engine | Vite + React + TS + Tailwind; folder tree; import boundaries; clear canvas; quality stub; loader counter; GH Actions verify + Pages deploy | `pnpm verify` passes; placeholder renders |
| M2 | Timeline and interface | Virtual scroll, segments, gates, jump; Zustand snapshot; HUD in React | Empty stages scroll, hold, jump; core tests pass in Node |
| M3 | Content | Supabase schema and RLS; Refine admin; build-time snapshot; publish → Actions rebuild | Content edited in admin appears after publish |
| M6 | Plain mode and polish | Pre-rendered pages, both locales, a11y, SEO | Pages pass with scripts off |
| M4 | Stages | Each stage with models and beats | Runs on a mid-range phone at the lowest quality tier |
| M5 | Effects and sound | Shaders, post, beds, one-shots | Performance targets met on real devices |
| M7 | Release | Archive of earlier versions, live cutover | Site live; archives reachable |

## 2. Order

Milestones run in table order: plain mode (M6) comes right after content (M3), before stages (D21). Numbers keep the Port roadmap's names.

## Known gaps

- No calendar. Asset creation runs beside M2–M5 with no separate milestone.
