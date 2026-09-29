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
| `shadcn` | Component primitives (`components.json`, `src/components/ui/`) |
| `radix-ui` 1.8.1 | Radix primitives for stock shadcn admin UI |
| `class-variance-authority` 0.7.1 | shadcn variant helper |
| `clsx` 2.1.1, `tailwind-merge` 3.7.1 | `cn()` in `src/lib/utils.ts` |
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
| `eslint` | Lint, including import boundaries; any warning fails `pnpm run lint` (`--max-warnings 0`) |
| `scripts/check-file-length.mjs` | Fails verify when any `src/` or `scripts/` `.ts`/`.tsx`/`.mjs`/`.css` file exceeds 200 lines |
| Playwright (later) | End-to-end |

## Known gaps

- Do not narrow `tsconfig` `include` to the entry file: code not yet imported is never typechecked and workers report a false pass.
- `zustand` is installed (store bead `long18_github_io-3fm.8`).
- `@supabase/supabase-js` is installed for the build-time content snapshot (bead `long18_github_io-63z.8`).
- Admin shell (bead `long18_github_io-63z.11`): `react-router` 7.6.2, `@refinedev/core` 5.0.12, `@refinedev/react-router` 2.0.4, `@refinedev/supabase` 6.0.2, `@tanstack/react-query` 5.81.5 — react-router 7 used because `@refinedev/react-router` peer range is `^7.0.2`, not 8.x.
- Engine packages (howler, gsap) and experience-side shadcn usage are not wired yet; admin uses shadcn stock components only under `src/components/ui/`.
- `vite-plugin-glsl` and Playwright wait for later beads.
- Lockfile pins: see `pnpm-lock.yaml` after `pnpm install`.
