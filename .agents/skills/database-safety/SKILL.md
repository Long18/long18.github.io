---
name: database-safety
description: PostgreSQL best practices, RLS, query optimization, migration safety, pgTAP testing
---

# Database Safety Skill

PostgreSQL best practices for Portfolio v4. Binding: Supabase Postgres Best Practices, D28, architecture.md.

## When to Use
- Designing database schemas
- Writing migrations
- Optimizing queries
- Reviewing RLS policies
- Performance tuning
- Data integrity verification

## Core Principles (Binding)

### 1. Safety First
```
- All migrations REVERSIBLE (UP + DOWN)
- All tables have RLS ENABLED
- All policies have pgTAP TESTS
- NO direct production changes (D28: local only until owner approval)
- Service role NEVER in browser
```

### 2. Schema Design
```
NAMING:
- Tables: snake_case, plural (projects, project_sections)
- Columns: snake_case (created_at, updated_at)
- Indexes: idx_<table>_<columns>
- Foreign keys: fk_<table>_<ref_table>
- Triggers: trg_<table>_<action>

COLUMNS:
- UUID PK: id uuid PRIMARY KEY DEFAULT gen_random_uuid()
- Timestamps: created_at timestamptz DEFAULT now(), updated_at timestamptz DEFAULT now()
- Soft delete: deleted_at timestamptz (nullable) + partial unique index
- JSONB for flexible content with GIN indexes

CONSTRAINTS:
- NOT NULL by default
- CHECK constraints for business rules
- Foreign keys with ON DELETE CASCADE/SET NULL
- Partial indexes for common filters
```

### 3. RLS Policies (Binding)
```
PATTERN:
ALTER TABLE <table> ENABLE ROW LEVEL SECURITY;

-- Public read (published only)
CREATE POLICY "public_read" ON <table>
  FOR SELECT USING (published = true AND deleted_at IS NULL);

-- Owner write
CREATE POLICY "owner_write" ON <table>
  FOR ALL USING (auth.uid() = owner_id)
  WITH CHECK (auth.uid() = owner_id);

-- Admin (service role only - Edge Functions)
CREATE POLICY "admin_all" ON <table>
  FOR ALL USING (auth.role() = 'service_role')
  WITH CHECK (auth.role() = 'service_role');

TESTING (pgTAP):
SELECT plan(3);
SELECT results_eq(
  'SELECT * FROM <table> WHERE published = true',
  'SELECT * FROM <table> WHERE published = true AND deleted_at IS NULL',
  'Public read policy filters correctly'
);
-- ... more tests
SELECT * FROM finish();
```

### 4. Query Optimization
```
INDEXES:
- Composite for multi-column WHERE
- Partial for filtered queries (WHERE published = true)
- GIN for JSONB content (sections, blocks, media)
- BRIN for time-series (analytics, progression)

AVOID:
- SELECT * (specify columns)
- N+1 queries (use JOINs, batch loading)
- Functions in WHERE on indexed columns
- OFFSET pagination (use cursor/keyset)

EXPLAIN ANALYZE:
- Run on all new queries
- Target: <10ms for OLTP, <100ms for analytics
- Check: Seq Scan, Index Scan, Bitmap Heap Scan
```

### 5. Migration Safety
```
RULES:
- One logical change per migration
- UP and DOWN in same file
- Test DOWN with: supabase db reset → supabase migration up → supabase migration down
- pgTAP tests pass before and after
- No destructive changes without owner approval

TEMPLATE:
-- Migration: <description>
-- Up
BEGIN;
-- 1. Add column nullable
ALTER TABLE x ADD COLUMN y type;
-- 2. Backfill
UPDATE x SET y = ...;
-- 3. Add NOT NULL + default
ALTER TABLE x ALTER COLUMN y SET NOT NULL, ALTER COLUMN y SET DEFAULT ...;
COMMIT;

-- Down
BEGIN;
ALTER TABLE x DROP COLUMN y;
COMMIT;
```

### 6. Triggers & Functions
```
UPDATED_AT TRIGGER:
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END $$;

CREATE TRIGGER trg_<table>_updated_at
  BEFORE UPDATE ON <table>
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

SOFT DELETE TRIGGER:
CREATE OR REPLACE FUNCTION soft_delete()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN
  NEW.deleted_at = now();
  RETURN NEW;
END $$;
```

## Quality Gates
```
MUST PASS:
- supabase test db (all pgTAP tests)
- pnpm db:test (local Supabase)
- Migration reversible (reset → up → down → up)
- RLS enabled on ALL tables
- All policies have tests
- No Seq Scan on production queries (EXPLAIN ANALYZE)
- Type generation: supabase gen types typescript --local (Supabase CLI) or mcp__supabase__generate_typescript_types
```

## Anti-Patterns (Never)
```
❌ Migration without DOWN
❌ RLS disabled
❌ Policy without pgTAP test
❌ Service role in browser
❌ Direct production push (D28)
❌ Destructive column drop without soft delete
❌ SELECT * in production queries
❌ N+1 queries in Edge Functions
❌ Unindexed foreign keys
❌ JSONB without GIN index when queried
❌ Functions in WHERE on indexed columns
```

## Integration with Portfolio v4
- D28: Local-only migrations until owner approval
- D10-D13: Supabase = data only, build-time snapshot
- D30: Content schemas + snapshot
- D46: Profile phone/birthday (local migration)
- D52-D55: Projects, media, Cache Storage
- Supabase Agent Skills: postgres best practices