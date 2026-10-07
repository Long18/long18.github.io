import { describe, expect, it } from 'vitest';

import {
  readUpdatedAt,
  selectEditedSince,
  type EditedSinceRow,
} from '../../../src/admin/overview/edited-since';

const row = (id: string, updatedAt: string): EditedSinceRow => ({
  id,
  name: id,
  kind: 'project',
  updatedAt,
  editHref: '/admin/projects',
});

describe('selectEditedSince', () => {
  it('returns rows newer than the last build', () => {
    const last = '2026-01-01T12:00:00.000Z';
    const rows = [
      row('old', '2025-12-31T12:00:00.000Z'),
      row('new', '2026-01-02T08:00:00.000Z'),
    ];
    expect(selectEditedSince(last, rows).map((r) => r.id)).toEqual(['new']);
  });

  it('returns nothing without a last build time', () => {
    expect(selectEditedSince(null, [row('x', '2026-01-02T08:00:00.000Z')])).toEqual([]);
  });
});

describe('readUpdatedAt', () => {
  it('reads optional updated_at', () => {
    expect(readUpdatedAt({ updated_at: '2026-01-02' })).toBe('2026-01-02');
    expect(readUpdatedAt({})).toBeNull();
  });
});