# Toolchain

Status: Planned

Target packages for the v4 scaffold. Versions are pinned only when install proves a need.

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

- Exact version pins wait for M1 install.
- Compatibility between the newest React, Vite and Tailwind is verified at scaffold time.
