import { describe, expect, it } from 'vitest';

import { needsPublishedSlugConfirm } from '../../../src/admin/projects/project-form-slug-guard';

describe('needsPublishedSlugConfirm', () => {
  it('requires confirm when a published slug changes', () => {
    expect(needsPublishedSlugConfirm(true, 'heroic-defense', 'heroic-defence')).toBe(true);
  });

  it('skips when draft is unpublished or slug unchanged', () => {
    expect(needsPublishedSlugConfirm(false, 'a', 'b')).toBe(false);
    expect(needsPublishedSlugConfirm(true, 'same', 'same')).toBe(false);
    expect(needsPublishedSlugConfirm(true, undefined, 'new')).toBe(false);
  });
});