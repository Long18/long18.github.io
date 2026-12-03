import { describe, expect, it } from 'vitest';

import { formatPeriod } from '../../src/plain/about/period';

describe('quest log period', () => {
  it('reads month-only content dates without shifting the month', () => {
    expect(formatPeriod('2025-01', null, 'en')).toBe('Jan 2025 — Now');
    expect(formatPeriod('2022-04', '2022-06', 'en')).toBe('Apr 2022 — Jun 2022');
  });

  it('accepts full dates and speaks Vietnamese', () => {
    expect(formatPeriod('2024-05-20', '2025-01-31', 'en')).toBe('May 2024 — Jan 2025');
    expect(formatPeriod('2025-01', null, 'vi')).toMatch(/2025 — Hiện tại$/);
  });
});
