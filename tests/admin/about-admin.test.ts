import { describe, expect, it } from 'vitest';

import { formatAboutDateRange } from '../../src/admin/about/format-about-dates';
import { skillIconSlugFormatError, skillMarkLetters } from '../../src/admin/about/skill-icon-slug';

describe('formatAboutDateRange', () => {
  it('shows years only and “now” when open-ended', () => {
    expect(formatAboutDateRange('2025-01-01', null)).toMatch(/^2025 –/);
    expect(formatAboutDateRange('2024-05-01', '2025-01-01')).toBe('2024 – 2025');
  });
});

describe('skill icon slug', () => {
  it('accepts Port-style slugs and rejects garbage', () => {
    expect(skillIconSlugFormatError('unity')).toBeNull();
    expect(skillIconSlugFormatError('not valid')).not.toBeNull();
  });

  it('falls back to name letters like Port admin.js', () => {
    expect(skillMarkLetters('Unity', null)).toBe('Un');
    expect(skillMarkLetters('C#', 'C#')).toBe('C#');
  });
});