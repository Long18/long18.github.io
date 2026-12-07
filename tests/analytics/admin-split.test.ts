import { describe, expect, it } from 'vitest';

// Raw sources of every public module; src/admin is the lazy /admin chunk and may use the client.
const sources = import.meta.glob('../../src/**/*.{ts,tsx}', {
  query: '?raw',
  import: 'default',
  eager: true,
}) as Record<string, string>;

// Build-time only (scripts/build-content-snapshot.mjs); never reached from the browser entry.
const buildTimeOnly = new Set(['../../src/content/snapshot/fetch-rows.ts']);

const staticImport =
  /(?:import\s+(?:type\s+)?(?:[^'"]+\s+from\s+)?|export\s+(?:type\s+)?[^'"]+\s+from\s+)['"]([^'"]+)['"]/g;

function pullsAdminCode(specifier: string): boolean {
  return (
    specifier === '@supabase/supabase-js' ||
    specifier.startsWith('@refinedev/') ||
    /(^|\/)admin\//.test(specifier)
  );
}

describe('public bundle keeps admin code lazy', () => {
  it('has no static import of the admin tree, supabase-js or refine outside src/admin', () => {
    const offenders: string[] = [];
    for (const [path, source] of Object.entries(sources)) {
      if (path.startsWith('../../src/admin/') || buildTimeOnly.has(path)) continue;
      for (const match of source.matchAll(staticImport)) {
        // `import type` is erased at build time, so it cannot pull the client in.
        if (match[0].startsWith('import type') || match[0].startsWith('export type')) continue;
        if (pullsAdminCode(match[1])) offenders.push(`${path} → ${match[1]}`);
      }
    }
    expect(offenders).toEqual([]);
  });
});
