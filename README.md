# Portfolio v4 — Lê Nguyễn Thành Long (William)

Interactive portfolio: a short 3D experience and a plain accessible version of the same content. English and Vietnamese. Role: Game Engineer.

## Status

Governance and foundation docs are in place. The Vite application is not scaffolded yet. The previous Next.js site remains in the tree until M1 replaces it; agents must not extend that legacy app (see `CLAUDE.md`).

## Agent entry

| File | Role |
|---|---|
| [`CLAUDE.md`](CLAUDE.md) | Rules (also linked as `AGENTS.md`) |
| [`DESIGN.md`](DESIGN.md) | Design contract |
| [`docs/README.md`](docs/README.md) | Documentation index |
| [`docs/foundation/architecture.md`](docs/foundation/architecture.md) | Layers and import rules |
| [`docs/roadmap.md`](docs/roadmap.md) | Milestones |

Tasks: `bd ready`. Skills: `.agents/skills/` (`commit`, `beads`).

## Commands (after M1)

```bash
pnpm install
pnpm dev
pnpm verify
```

Today:

```bash
node scripts/check-docs.mjs
node scripts/check-commits.mjs
bd ready
```

## Host and data

- Host: GitHub Pages via GitHub Actions.
- Data: Supabase (Auth, database, storage, Edge Functions). Public pages use a build-time content snapshot.

## Licence

Site content and original code in this repository belong to the owner unless a row in `docs/assets/manifest.md` says otherwise.
