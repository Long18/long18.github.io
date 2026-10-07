import { describe, expect, it } from 'vitest';

import { coverAssetPath, isIosClient } from '../../src/content/cover-platform';

const android = '/assets/images/game/melody-connect.jpg';
const iosArt = '/assets/images/game/melody-connect-ios.jpg';

describe('coverAssetPath', () => {
  it('keeps the stored cover off iOS', () => {
    expect(coverAssetPath(android, false)).toBe(android);
    expect(coverAssetPath(null, true)).toBeNull();
  });

  it('swaps Melody Connect to the App Store key art on iOS', () => {
    expect(coverAssetPath(android, true)).toBe(iosArt);
    expect(coverAssetPath('/assets/images/game/dopameme.jpg', true)).toBe(
      '/assets/images/game/dopameme.jpg',
    );
  });
});

describe('isIosClient', () => {
  it('recognises iPhone, iPad, and iPadOS reporting as a Mac', () => {
    expect(isIosClient('Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X)')).toBe(true);
    expect(isIosClient('Mozilla/5.0 (iPad; CPU OS 17_0 like Mac OS X)')).toBe(true);
    expect(isIosClient('Mozilla/5.0 (Linux; Android 14)')).toBe(false);
    expect(isIosClient('Mozilla/5.0 (Macintosh)', 'MacIntel', 5)).toBe(true);
    expect(isIosClient('Mozilla/5.0 (Macintosh)', 'MacIntel', 0)).toBe(false);
  });
});
