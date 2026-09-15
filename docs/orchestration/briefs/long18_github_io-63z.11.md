# Worker brief — long18_github_io-63z.11

Status: Draft

## Worker contract

- Do only the bead task named. Do not expand scope.
- Do not rethink architecture; follow `docs/foundation/architecture.md` and `CLAUDE.md`.
- Do not use thinking/reasoning mode. Execute → test → report.
- Report in exact STATUS/METRICS shape from `docs/orchestration/orchestrator-brief.md`.
- If blocked, stop and return ASK. Do not invent policy.
- Do not commit or push. Do not add packages unless the brief says so.
- Claim with `bd update <id> --claim`; close with `bd close <id>` only when acceptance passes.
- Other workers run in parallel: touch ONLY the files listed under "Owns".
- One other worker edits `supabase/` and runs the local Supabase stack at the same time; ignore it.
- Packages allowed for this bead (Port toolchain): `react-router`, `@refinedev/core`, `@refinedev/react-router`, `@refinedev/supabase`, `@tanstack/react-query`. Before installing, read each binding's peer range (`pnpm view <pkg> peerDependencies`) and pick versions that agree (Port pins: react-router 8.5.2, core 5.0.12, react-router binding 2.0.4, supabase 6.0.2 — if the binding needs another react-router major, use that major and say so in NOTES). No shadcn, no other packages.
- Spec (read-only): `/Users/long18/Desktop/Projects/Port/docs/features/admin/README.md` §1–§2. Files ≤ 200 lines; one public component per file. The admin never imports `src/engine`.

## Bead

`long18_github_io-63z.11` — Lazy /admin route with Refine shell

## Goal

1. `src/main.tsx` mounts a router: `/` → the existing `App`; `/admin/*` → `lazy(() => import('./admin/admin-app'))` in `Suspense`. The experience must behave exactly as before.
2. `src/admin/supabase-client.ts`: `createClient` from `VITE_SUPABASE_URL`/`VITE_SUPABASE_ANON_KEY`; when unset, export `null` and the admin shows a "Supabase is not configured" screen.
3. `src/admin/admin-app.tsx`: Refine with `@refinedev/supabase` data provider and the react-router binding; resources `project`, `category`, `profile`, `experience`, `education`, `skill`, `site_text`, `stage_content` registered with placeholder list pages; a top bar (mark + "Admin", sections Overview, Projects, About, Story, link back to the site) per §1 in plain Tailwind. No sign-in yet (bead 63z.12). Admin strings live in `src/admin/admin-text.ts` (English only).
4. GitHub Pages has no rewrites: `scripts/spa-fallback.mjs` copies `dist/index.html` to `dist/404.html` after build; wire it into the `build` script. Vite `build.manifest: true`.
5. `scripts/check-admin-split.mjs`: reads `dist/.vite/manifest.json` and fails if the entry chunk (or any chunk it imports statically) contains `@refinedev` or `supabase-js` code (search the files for `refine`/`supabase` markers). Append it to `verify` after build.

## Tests

`tests/admin/supabase-client.test.ts` (null without env); `check-admin-split` passing in `pnpm verify` is the split test. Report entry and admin chunk sizes.

## Owns

`src/main.tsx`, `src/admin/**`, `scripts/spa-fallback.mjs`, `scripts/check-admin-split.mjs`, `vite.config.ts`, `package.json`, `pnpm-lock.yaml`, `tests/admin/**`, `docs/features/admin/README.md` (status + Known gaps), `docs/foundation/toolchain.md` (installed versions).

## Report path

`/private/tmp/claude-502/-Users-long18-Desktop-Projects-long18-github-io/467ff289-5818-487b-8e06-b68f2fbffe61/scratchpad/long18_github_io-63z.11.txt` — only there, not under docs/.

## Known gaps

- None recorded yet.
