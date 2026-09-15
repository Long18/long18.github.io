import { describe, expect, it } from 'vitest';

import {
  dateColumnToMonth,
  isPresentEndDate,
  monthToDateColumn,
} from '../../../src/admin/kit/month-value';

describe('month conversion', () => {
  it('maps YYYY-MM to YYYY-MM-01', () => {
    expect(monthToDateColumn('2024-06')).toBe('2024-06-01');
    expect(monthToDateColumn('')).toBeNull();
    expect(monthToDateColumn('bad')).toBeNull();
  });

  it('maps date column back to month', () => {
    expect(dateColumnToMonth('2024-06-01')).toBe('2024-06');
    expect(dateColumnToMonth('')).toBe('');
    expect(dateColumnToMonth(null)).toBe('');
  });

  it('treats empty end as present', () => {
    expect(isPresentEndDate('')).toBe(true);
    expect(isPresentEndDate('2024-01')).toBe(false);
  });
});