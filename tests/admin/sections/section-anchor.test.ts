import { describe, expect, it } from 'vitest';

import {
  anchorFromEnglishTitle,
  normalizeSectionSlug,
  slugFromTitleUnlessEdited,
} from '../../../src/admin/sections/section-anchor';

describe('section-anchor', () => {
  it('builds a kebab slug from the English title', () => {
    expect(anchorFromEnglishTitle('What I Built')).toBe('what-i-built');
    expect(anchorFromEnglishTitle('  Maps & Levels  ')).toBe('maps-levels');
  });

  it('falls back when the title has no letters or digits', () => {
    expect(anchorFromEnglishTitle('…')).toBe('section');
  });

  it('normalizes an edited slug', () => {
    expect(normalizeSectionSlug('  Custom_Slug!! ')).toBe('custom-slug');
  });

  it('keeps a manual slug when the owner edited it', () => {
    expect(slugFromTitleUnlessEdited('Overview', 'my-anchor', true)).toBe('my-anchor');
  });

  it('follows the English title until the slug is edited', () => {
    expect(slugFromTitleUnlessEdited('Weapons', 'overview', false)).toBe('weapons');
  });
});