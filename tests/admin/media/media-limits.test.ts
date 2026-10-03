import { describe, expect, it } from 'vitest';

import {
  MEDIA_LIMIT_BYTES,
  mediaSizeCheck,
  posterSizeCheck,
} from '../../../src/admin/media/media-limits';

describe('mediaSizeCheck', () => {
  it('blocks image above 8 MB', () => {
    const r = mediaSizeCheck('image', MEDIA_LIMIT_BYTES.image + 1);
    expect(r.level).toBe('error');
  });

  it('warns on large gif', () => {
    const r = mediaSizeCheck('animation', 4 * 1024 * 1024);
    expect(r.level).toBe('warning');
  });

  it('warns on large video', () => {
    const r = mediaSizeCheck('video', 25 * 1024 * 1024);
    expect(r.level).toBe('warning');
  });

  it('passes small video', () => {
    expect(mediaSizeCheck('video', 1024).level).toBe('ok');
  });
});

describe('posterSizeCheck', () => {
  it('blocks poster above 1 MB', () => {
    expect(posterSizeCheck(MEDIA_LIMIT_BYTES.poster + 1).level).toBe('error');
  });
});