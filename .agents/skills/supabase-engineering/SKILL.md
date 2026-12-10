---
name: supabase-engineering
description: Supabase PostgreSQL, Edge Functions, data modeling, migrations, RLS, content snapshot
---

# Supabase Engineering Skill

Supabase rules and workflow for Portfolio v4. Used by the `backend-engineer` agent. Binding: the Supabase agent skills, D10 to D13, D28, D30, D31, D46, D52 to D55. `CLAUDE.md` wins over this file.

## When to Use
- Migrations (`supabase/migrations/`)
- Edge Functions (`supabase/functions/`)
- Schema design (tables, RLS, indexes, triggers)
- Seed data (`supabase/seed.sql`)
- Content snapshot generation (`scripts/build-content-snapshot.mjs`)
- Admin data queries (Refine integration)

## Architecture Constraints (Binding)
```
CONTENT LAYER (src/content/):
- Zod schemas, snapshot types, queries
- Imports @supabase/supabase-js, zod; never imports engine or interface

ADMIN (src/admin/):
- Refine + Supabase binding, lazy-loaded at /admin; never imports engine

PUBLIC SITE:
- Build-time snapshot only; no runtime Supabase dependency for first paint
- CI reads published rows, writes locale JSON, builds the static site

PUBLISH FLOW (D12, D13):
- Owner action → Edge Function → GitHub Actions rebuild; secrets never reach the browser
```

## Database Rules (Binding)
```
MIGRATIONS:
- All in supabase/migrations/, named YYYYMMDDHHMMSS_description.sql (snake_case)
- Reversible (DOWN migration); pgTAP tests in supabase/tests/
- LOCAL ONLY until the owner approves a remote push (D28)

RLS:
- Enabled on all tables; least privilege; no USING (true) without justification
- Service role key never in the browser; pgTAP tests for all policies

SEED:
- supabase/seed.sql is a tiny local fixture only (D86); production content stays in hosted Supabase

CONTENT SNAPSHOT:
- scripts/build-content-snapshot.mjs (pnpm content:snapshot), run by CI before the build
  (.github/workflows/pages.yml); pnpm build does not run it
- Reads Supabase rows (src/content/snapshot/fetch-rows.ts) or, without Supabase,
  the fixture (src/content/snapshot/fixture.ts)
- Output: src/content/snapshot/generated/<locale>.json (en, vi)
- Includes: profile, projects, story, explore map, versions
```

## Edge Function Rules
```
- Deno/TypeScript; verify_jwt: true unless the owner specifies otherwise
- Rate limiting on all endpoints; input validation with Zod
- No server-side file or OS access: no COPY FROM PROGRAM, pg_read_file, pg_ls_dir, lo_import
- Error handling: no stack traces to the client; structured logging
- Secrets via the Supabase dashboard only (create_edge_function_secret), never in code

EXISTING FUNCTIONS:
- track-client-event: analytics ingestion, allowlist, rate limit
- publish-workflow: triggers the GitHub Actions rebuild
- Layout: supabase/functions/<name>/index.ts (Deno.serve entry) + handler.ts (+ helpers)
```

## Workflow

### 1. Read First
- Task brief and any design from `software-architect`
- `docs/foundation/architecture.md` (Content layer), `docs/features/content/README.md`, `docs/features/admin/README.md`, `docs/operations/local-supabase.md`
- Decisions above; existing migrations and Edge Functions

### 2. Migration
```
1. Write the pgTAP test first (supabase/tests/<name>.test.sql): RLS, triggers, functions, constraints
2. Run it and confirm it fails
3. Write the migration (UP + DOWN)
4. Run it and confirm it passes
5. supabase db reset (local), then pnpm db:test (supabase test db)
6. Regenerate TypeScript types if the task needs them: supabase gen types typescript --local
   (Supabase CLI) or mcp__supabase__generate_typescript_types. No generated database
   types file is committed today; the content layer types rows with zod.

TEMPLATE:
-- Migration: <description>
-- Up
BEGIN; ... COMMIT;
-- Down
BEGIN; ... COMMIT;
```

### 3. Schema Patterns
- Tables: UUID primary keys (`gen_random_uuid()`), `created_at`/`updated_at` (trigger), soft delete via nullable `deleted_at` plus a partial index, JSONB for flexible content
- RLS: public read of published content only; owner write where `auth.uid() = owner_id`; admin via service role in Edge Functions only; visitors see only their own data (progression, analytics)
- Indexes: partial for filtered queries, composite for common patterns, GIN for JSONB search

### 4. Edge Function
1. Define the Zod input schema.
2. Implement with JWT verification, rate limiting, Zod parse, safe error handling, structured logging.
3. Test locally: `supabase functions serve`.
4. Deploy with `mcp__supabase__deploy_edge_function` (owner approval for production); set secrets through the dashboard.

### 5. Content Snapshot Verification
- `pnpm content:snapshot` writes both locales
- `pnpm m3:local-pipeline` validates the snapshot has content
- `node scripts/check-docs.mjs` validates snapshot references

## Quality Gates
- `pnpm db:test` (pgTAP via `supabase test db`)
- `pnpm typecheck`, `pnpm lint`, `pnpm build`
- `node scripts/check-docs.mjs` if docs changed
- Migration reversible (`supabase db reset` works)

## Anti-Patterns (Never)
- Pushing migrations remotely without owner approval (D28)
- RLS disabled on any table; service role key in browser code
- Runtime Supabase calls in the public site
- Secrets in code, `.env`, build output or logs
- Edge Function without JWT verification (unless an explicit exception), rate limiting or input validation
- Schema changes without pgTAP tests

## Ownership
- Do not modify `src/engine/**` or the engine packages: that is `threejs-engineer` or `software-architect`.
- Do not modify `src/hud`, `src/panels`, `src/plain`: that is `frontend-engineer`.
- Write tests first (pgTAP for the database, Vitest for TypeScript); never weaken or fake a test; stop and ask when the specification is ambiguous.

## Owner Approval Required (CLAUDE.md "Do not touch without the owner's approval")
- Supabase RLS policies: any creation or change
- Authentication settings: config, providers, templates
- Applied migrations: remote push (`pnpm db:push-remote`, `pnpm db:apply-seed-remote`)
- Deployment configuration: GitHub Actions secrets, DNS
- The production Supabase project: any direct change

## Decisions
- D10: Supabase for Auth, Postgres, Storage, Edge Functions
- D11: build-time content snapshot
- D12: GitHub Pages host, Actions deploy
- D13: publish → Edge Function → GitHub Actions
- D28: local-only migrations until the owner approves
- D30: content schemas and snapshot
- D31: ad-blocker-safe URLs (no analytics, consent or events in Vite paths)
- D46: profile phone and birthday (local migration)
- D52: assets without a licence do not block deploy
- D53: plain pages use the content snapshot
- D54, D55: projects with web builds; Cache Storage
