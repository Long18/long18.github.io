import { describe, expect, it } from 'vitest';

import {
  isHostedVideoUrl,
  kindFromMime,
  mediaKindForInput,
} from '../../../src/admin/media/media-kind';

describe('kindFromMime', () => {
  it('maps still images', () => {
    expect(kindFromMime('image/png')).toBe('image');
    expect(kindFromMime('image/jpeg')).toBe('image');
  });

  it('maps gif and animated webp to animation', () => {
    expect(kindFromMime('image/gif')).toBe('animation');
    expect(kindFromMime('image/webp', { animated: true })).toBe('animation');
    expect(kindFromMime('image/webp', { animated: false })).toBe('image');
  });

  it('maps video', () => {
    expect(kindFromMime('video/mp4')).toBe('video');
  });
});

describe('isHostedVideoUrl', () => {
  it('accepts youtube and vimeo watch URLs', () => {
    expect(isHostedVideoUrl('https://www.youtube.com/watch?v=abc')).toBe(true);
    expect(isHostedVideoUrl('https://vimeo.com/123')).toBe(true);
  });

  it('rejects unknown hosts', () => {
    expect(isHostedVideoUrl('https://evil.example/v')).toBe(false);
  });
});

describe('mediaKindForInput', () => {
  it('returns embed for an allowed pasted link', () => {
    expect(mediaKindForInput({ pastedUrl: 'https://youtu.be/abc' })).toBe('embed');
  });

  it('returns null for unknown paste', () => {
    expect(mediaKindForInput({ pastedUrl: 'not a url' })).toBe(null);
  });
});