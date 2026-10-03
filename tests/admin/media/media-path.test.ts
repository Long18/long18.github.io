import { describe, expect, it } from 'vitest';

import {
  buildMediaObjectPath,
  buildPosterObjectPath,
  buildProfileObjectPath,
} from '../../../src/admin/media/media-path';

describe('buildMediaObjectPath', () => {
  it('uses project id, slot, and extension', () => {
    const path = buildMediaObjectPath({
      projectId: 'p1',
      slot: 'cover',
      randomId: 'r1',
      ext: 'png',
    });
    expect(path).toBe('p1/cover/r1.png');
  });
});

describe('buildPosterObjectPath', () => {
  it('places poster beside the media file', () => {
    expect(buildPosterObjectPath('p1/hero/x.mp4')).toBe('p1/hero/x-poster.mp4');
  });
});

describe('buildProfileObjectPath', () => {
  it('prefixes profile/', () => {
    expect(buildProfileObjectPath({ randomId: 'a', ext: 'jpg' })).toBe('profile/a.jpg');
  });
});