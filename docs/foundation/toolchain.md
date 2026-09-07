# Toolchain

Status: Prototyped

Target packages for the v4 scaffold. M1 bead `p1h.1` installed the build and quality subset below via `pnpm install` (2026-11-22).

## 1. Build and language

| Package | Role |
|---|---|
| `pnpm` | Package manager |
| `vite` | Dev server and build |
| `@vitejs/plugin-react` | React in Vite |
| `typescript` | Strict mode |
| `vite-plugin-glsl` | Shader imports |

## 2. Experience engine

| Package | Role |
|---|---|
| `three` | Rendering |
| `gsap` | Tweens inside segments (not scroll) |
| `howler` | Sound |
| `lil-gui` | Debug panel, development only |

## 3. Interface

| Package | Role |
|---|---|
| `react`, `react-dom` | Interface |
| `tailwindcss` | Styling from tokens |
| `shadcn` | Component primitives |
| `motion` | Interface transitions only |
| `zustand` | Store between core and interface |

## 4. Content and admin

| Package | Role |
|---|---|
| `@supabase/supabase-js` | Client |
| `zod` | Schemas |
| Refine + Supabase binding | Admin |

## 5. Quality

| Package | Role |
|---|---|
| `vitest` | Unit tests |
| `eslint` | Lint, including import boundaries |
| Playwright (later) | End-to-end |

## Known gaps

- `zustand` is installed (store bead `long18_github_io-3fm.8`).
- Engine, interface, and admin packages (three, howler, gsap, shadcn, Refine, Supabase client) are not installed yet.
- `vite-plugin-glsl` and Playwright wait for later beads.
- Lockfile pins: see `pnpm-lock.yaml` after `pnpm install`.
