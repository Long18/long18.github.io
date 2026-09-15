import { describe, expect, it } from 'vitest';

import { formatAboutDateRange } from '../../../src/admin/about/format-about-dates';
import { aboutText } from '../../../src/admin/about/about-text';

describe('formatAboutDateRange', () => {
  it('shows present when end date is null', () => {
    expect(formatAboutDateRange('2020-03-01', null)).toBe(`2020-03 – ${aboutText.present}`);
  });

  it('formats both ends', () => {
    expect(formatAboutDateRange('2019-01-01', '2021-06-01')).toBe('2019-01 – 2021-06');
  });
});