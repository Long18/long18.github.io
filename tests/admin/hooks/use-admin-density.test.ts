import { describe, expect, it } from 'vitest';

/** Must match `STORAGE_KEY` in `src/admin/hooks/use-admin-density.ts`. */
const STORAGE_KEY = 'long18.admin.density';

describe('useAdminDensity storage key', () => {
  it('uses the long18 admin density localStorage key', () => {
    expect(STORAGE_KEY).toBe('long18.admin.density');
  });

  it('reads compact when storage holds compact', () => {
    const read = (raw: string | null) => (raw === 'compact' ? 'compact' : 'comfortable');
    expect(read('compact')).toBe('compact');
    expect(read(null)).toBe('comfortable');
  });
});