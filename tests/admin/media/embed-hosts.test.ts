import { describe, expect, it } from 'vitest';

import { isAllowedEmbedUrl } from '../../../src/admin/media/embed-hosts';

describe('isAllowedEmbedUrl', () => {
  it.each([
    'https://www.youtube.com/watch?v=abc',
    'https://youtu.be/abc',
    'https://www.youtube-nocookie.com/embed/abc',
    'https://vimeo.com/123',
    'https://itch.io/embed/123456',
    'https://itch.io/embed-upload/123456',
    'https://streamable.com/abc12',
    'https://streamable.com/e/abc12',
    'https://www.loom.com/share/0f1e2d',
    'https://www.loom.com/embed/0f1e2d',
  ])('accepts %s', (url) => {
    expect(isAllowedEmbedUrl(url)).toBe(true);
  });

  it.each([
    '',
    'https://example.com/video',
    'https://itch.io/games',
    'https://loom.com.evil.test/share/abc',
  ])('rejects %s', (url) => {
    expect(isAllowedEmbedUrl(url)).toBe(false);
  });
});
