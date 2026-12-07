---
name: supabase-engineering
description: Supabase PostgreSQL, Edge Functions, data modeling, migrations, RLS, content snapshot
---

# Supabase Engineering Skill

Supabase workflow for Portfolio v4. Binding: Supabase Agent Skills, D10-D13, D28, D30-D31, D46, D52-D55.

## When to Use
- Creating/modifying migrations (`supabase/migrations/`)
- Implementing Edge Functions (`supabase/functions/`)
- Designing database schemas (tables, RLS, indexes, triggers)
- Writing seed data (`supabase/seed.sql`)
- Content snapshot generation (`scripts/build-content-snapshot.mjs`)
- Admin data queries (Refine integration)

## Architecture Constraints (Binding)

### Layer Boundaries (architecture.md)
```
CONTENT LAYER (src/content/):
- Zod schemas, snapshot types, queries
- Imports @supabase/supabase-js, zod
- NEVER imports engine, interface

ADMIN (src/admin/):
- Refine + Supabase binding
- Lazy-loaded at /admin
- NEVER imports engine

PUBLIC SITE:
- Build-time snapshot ONLY
- NO runtime Supabase dependency for first paint
- CI reads published rows → writes locale JSON → static site

PUBLISH FLOW (D12, D13):
- Owner action → Edge Function → GitHub Actions rebuild
- Secrets never reach browser
```

### Database Rules (Binding)
```
MIGRATIONS:
- All in supabase/migrations/
- Naming: YYYYMMDDHHMMSS_description.sql (snake_case)
- Reversible (DOWN migration)
- pgTAP tests in supabase/tests/
- LOCAL ONLY until owner approves remote push (D28)

RLS:
- ENABLED on ALL tables
- Policies follow least privilege
- No USING (true) without justification
- Service role key NEVER in browser
- pgTAP tests for all policies

SEED:
- supabase/seed.sql for local development
- Realistic data for testing
- No production secrets

CONTENT SNAPSHOT:
- scripts/build-content-snapshot.mjs
- Output: src/content/snapshot/generated/<locale>.json
- Runs at build time (pnpm build)
- Includes: profile, projects, story, explore_map, versions
```

### Edge Function Rules
```
DENO/TYPESCRIPT:
- verify_jwt: true unless owner specifies otherwise
- Rate limiting on all endpoints
- Input validation (Zod schemas)
- NO server-side file/OS access:
  - NO COPY FROM PROGRAM
  - NO pg_read_file
  - NO pg_ls_dir
  - NO lo_import
- Secrets via Supabase dashboard only (create_edge_function_secret)

EXISTING FUNCTIONS:
- track-client-event: analytics ingestion, allowlist, rate limit
- publish-workflow: triggers GitHub Actions rebuild
```

## Workflow

### 1. Migration Development
```
PROCESS:
1. Read feature brief + architecture design
2. Check existing migrations (supabase/migrations/)
3. Check decisions: D10-D13, D28, D30-D31, D46, D52-D55
4. Write pgTAP test FIRST (supabase/tests/<migration>.test.sql)
   - Test RLS policies
   - Test business logic (triggers, functions)
   - Test constraints
5. Run test → CONFIRM FAIL
6. Write migration (UP + DOWN)
7. Run test → CONFIRM PASS
8. Run supabase db reset (local)
9. Run supabase test db
10. Generate TypeScript types: pnpm supabase gen types

MIGRATION TEMPLATE:
-- Migration: <description>
-- Up
BEGIN;
-- ... statements ...
COMMIT;

-- Down
BEGIN;
-- ... reverse statements ...
COMMIT;
```

### 2. Schema Design Patterns
```
TABLES:
- UUID primary keys (gen_random_uuid())
- created_at, updated_at timestamps (trigger)
- Soft deletes: deleted_at (nullable) + partial index
- JSONB for flexible content (sections, blocks, media)

RLS POLICIES:
- Public read: published content only
- Owner write: auth.uid() = owner_id
- Admin: service role (Edge Functions only)
- Visitor: own data only (progression, analytics)

INDEXES:
- Partial indexes for filtered queries
- Composite for common query patterns
- GIN for JSONB content search
```

### 3. Edge Function Development
```
PROCESS:
1. Read feature brief
2. Define Zod schema for input validation
3. Implement handler with:
   - JWT verification (verify_jwt: true)
   - Rate limiting (per IP/user)
   - Input validation (Zod parse)
   - Error handling (no stack traces to client)
   - Structured logging
4. Test locally: supabase functions serve
5. Deploy: mcp__supabase__deploy_edge_function
6. Set secrets: mcp__supabase__create_edge_function_secret

STRUCTURE:
supabase/functions/<name>/
├── index.ts          # Entry point (Deno.serve)
├── handler.ts        # Business logic
├── types.ts          # Zod schemas + types
└── deno.json         # Deno config (if needed)
```

### 4. Content Snapshot
```
SCRIPT: scripts/build-content-snapshot.mjs

FLOW:
1. Connect to local Supabase (or remote if configured)
2. Query published content (RLS filters automatically)
3. Transform to typed JSON (Zod validated)
4. Write: src/content/snapshot/generated/en.json, vi.json
5. Build consumes snapshot for static generation

SNAPSHOT SCHEMA:
{
  profile: ProfileSnapshot,
  projects: ProjectSnapshot[],
  story: StorySnapshot,
  exploreMap: ExploreMapSnapshot,
  versions: VersionSnapshot[],
  i18n: { en: {...}, vi: {...} }
}

VERIFICATION:
- pnpm build includes snapshot generation
- m3:local-pipeline validates snapshot has content
- check-docs validates snapshot references
```

### 5. Type Generation
```
COMMAND: pnpm supabase gen types (or mcp__supabase__generate_typescript_types)

OUTPUT: src/content/snapshot/types.ts (or similar)

USAGE:
- Import types in src/content/
- Zod schemas mirror types for runtime validation
- Admin Refine resources use types
- Keep in sync: run after every migration
```

## Quality Gates
```
MUST PASS:
- pnpm db:test (local Supabase)
- supabase test db (pgTAP)
- pnpm typecheck
- pnpm lint
- pnpm build (includes snapshot generation)
- check-docs.mjs (if docs changed)
- Migration reversible (supabase db reset works)
```

## Anti-Patterns (Never)
```
❌ Pushing migrations remotely without owner approval (D28)
❌ RLS disabled on any table
❌ Service role key in browser code
❌ Runtime Supabase calls in public site (build-time snapshot only)
❌ Secrets in code, .env, build output, logs
❌ COPY FROM PROGRAM, pg_read_file, pg_ls_dir, lo_import
❌ Edge Function without JWT verification (unless explicit exception)
❌ Edge Function without rate limiting
❌ Edge Function without input validation
❌ Schema changes without pgTAP tests
```

## Integration with Portfolio v4
- D10: Supabase = Auth, Postgres, Storage, Edge Functions
- D11: Build-time content snapshot
- D12: GitHub Pages host, Actions deploy
- D13: Publish → Edge Function → GitHub Actions
- D28: Local-only migrations until owner approves
- D30: Content schemas, snapshot
- D31: Ad-blocker safe URLs (no analytics/consent/events in Vite paths)
- D46: Profile phone/birthday (local migration)
- D52: Assets without license don't block deploy
- D53: Plain pages use content snapshot
- D54-D55: Projects with web builds, Cache Storage