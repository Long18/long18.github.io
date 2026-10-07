# Report — long18_github_io-758

Status: Done

```
STATUS: pass
BEAD: long18_github_io-758
FILES:
src/admin/local-supabase-url.ts (new)
src/admin/sign-in-page.tsx
src/admin/admin-text.ts
src/admin/admin-signin.css
vite-local-owner-plugin.mjs (new)
vite.config.ts
tests/admin/local-supabase-url.test.ts (new)
docs/operations/local-supabase.md
docs/orchestration/reports/README.md (index row)
COMMANDS:
npx vitest run tests/admin
npx tsc --noEmit; npx tsc -p tsconfig.node.json --noEmit
npx eslint <touched files> --max-warnings 0
npx vite (hosted URL / loopback without keys) + curl POST /__local-owner-session
node scripts/check-docs.mjs
METRICS:
- typecheck: pass (touched files); full `tsc --noEmit` has 2 pre-existing errors in src/app/boot-app.tsx and src/engine/render/passes/dof-pass.ts
- lint: pass
- unit: pass (10 tests)
- verify: skipped (per brief)
NOTES:
- Button shows only when VITE_SUPABASE_URL is http loopback; plugin is `apply: 'serve'` and 404s otherwise (smoke: hosted URL 404, loopback without keys 400 "SUPABASE_SERVICE_ROLE_KEY is not set").
- Plugin reads env via `loadEnv(mode, root, '')` merged under `process.env`; Vite does not put non-VITE_ `.env.local` values into `process.env` by itself.
- Plugin imports `isLocalSupabaseUrl` from the TS module (Vite bundles the config); `vite.config.ts` uses one `@ts-expect-error` because the .mjs has no declaration file and a .d.mts was outside the allowed file list.
- After `setSession` the page navigates to `/admin`; the existing `Authenticated` guard runs the owner check. Nothing inserts into `private.owner`.
- The full generate_link → verify path was not exercised (live auth API calls forbidden by the brief); check-docs still reports 12 pre-existing orchestration-doc problems.
ASK: none
```

## Known gaps

- Successful local sign-in not exercised end to end against the local stack.
