import { describe, expect, it } from 'vitest';

import { toMediaError } from '../../../src/admin/media-library/data/media-error';

describe('toMediaError', () => {
  it('keeps the token a media function raised and the clashing name', () => {
    const error = toMediaError({ message: 'name_conflict', details: 'cover.png' });
    expect(error.code).toBe('name_conflict');
    expect(error.detail).toBe('cover.png');
  });

  it('maps anything else to unknown', () => {
    expect(toMediaError({ message: 'permission denied for table media_assets' }).code).toBe('unknown');
    expect(toMediaError(null).code).toBe('unknown');
  });
});
