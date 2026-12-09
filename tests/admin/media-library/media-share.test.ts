import { describe, expect, it } from 'vitest';

import type { MediaAsset, MediaFolder } from '../../../src/admin/media-library/data/media-types';
import { buildMediaIndex } from '../../../src/admin/media-library/explorer/media-index';
import { expiryFrom, isExpired, shareTargetName } from '../../../src/admin/media-library/share/share-state';

const NOW = Date.parse('2026-12-09T12:00:00.000Z');

describe('share links', () => {
  it('turns an expiry choice into a date from now', () => {
    expect(expiryFrom('never', NOW)).toBeNull();
    expect(expiryFrom('day', NOW)).toBe('2026-12-10T12:00:00.000Z');
    expect(expiryFrom('month', NOW)).toBe('2027-01-08T12:00:00.000Z');
  });

  it('knows when a link has expired', () => {
    expect(isExpired({ expires_at: null }, NOW)).toBe(false);
    expect(isExpired({ expires_at: '2026-12-09T12:00:00.000Z' }, NOW)).toBe(true);
    expect(isExpired({ expires_at: '2026-12-09T12:00:01.000Z' }, NOW)).toBe(false);
  });

  it('names the shared file or folder, or null once it left the library', () => {
    const folder = { id: 'f', parent_id: null, name: 'Shots', deleted_at: null } as MediaFolder;
    const asset = { id: 'a', folder_id: 'f', name: 'hero.png', status: 'ready', deleted_at: null } as MediaAsset;
    const index = buildMediaIndex([folder], [asset], []);
    expect(shareTargetName({ asset_id: null, folder_id: 'f' }, index)).toBe('Shots');
    expect(shareTargetName({ asset_id: 'a', folder_id: null }, index)).toBe('hero.png');
    expect(shareTargetName({ asset_id: 'gone', folder_id: null }, index)).toBeNull();
  });
});
