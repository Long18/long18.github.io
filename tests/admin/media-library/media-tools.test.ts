import { describe, expect, it } from 'vitest';

import type { MediaShare } from '../../../src/admin/media-library/data/media-share-rpc';
import { buildMediaIndex } from '../../../src/admin/media-library/explorer/media-index';
import type { TrashRow } from '../../../src/admin/media-library/explorer/media-targets';
import { activityCsv, activityDetail, activityItem, type ActivityRow } from '../../../src/admin/media-library/tools/media-activity';
import { mediaNotices } from '../../../src/admin/media-library/tools/media-notices';

const NOW = Date.parse('2026-12-10T12:00:00Z');
const DAY = 86_400_000;
const share = (expires: number | null) => ({ expires_at: expires === null ? null : new Date(expires).toISOString() }) as MediaShare;
const trashed = (daysLeft: number) => ({ daysLeft, size: 0 }) as TrashRow;

describe('media notices', () => {
  it('counts links expiring within 3 days, Trash purging within 3 days, and storage from 80%', () => {
    const shares = [share(NOW + DAY), share(NOW + 3 * DAY), share(NOW + 4 * DAY), share(NOW - DAY), share(null)];
    expect(mediaNotices(shares, [trashed(0), trashed(3), trashed(10)], 80, 100, NOW)).toEqual([
      { key: 'shares', count: 2, place: 'shares' },
      { key: 'trash', count: 2, place: 'trash' },
      { key: 'storage', count: 80, place: 'health' },
    ]);
    expect(mediaNotices([], [], 79, 100, NOW)).toEqual([]);
  });
});

describe('media activity', () => {
  const row = (patch: Partial<ActivityRow>): ActivityRow => ({
    id: 1, action: 'upload', target_type: 'asset', target_id: null, metadata: {}, ip: null, user_agent: null,
    created_at: '2026-12-10T08:00:00Z', ...patch,
  });
  const index = buildMediaIndex([], [], []);

  it('names the item from the log first, then from the library', () => {
    expect(activityItem(row({ action: 'rename', metadata: { before: 'a.png', after: 'b.png' } }), index)).toBe('b.png');
    expect(activityItem(row({ action: 'move', metadata: { to: 'f1', name_after: 'c.png' } }), index)).toBe('c.png');
    expect(activityItem(row({ target_type: 'selection' }), index)).toBe('selection');
  });

  it('reads ids in the detail as names and lists as counts', () => {
    const named = buildMediaIndex([{ id: 'f0000000-0000-4000-8000-000000000001', name: 'Shots' } as never], [], []);
    const detail = { to: 'f0000000-0000-4000-8000-000000000001', assetIds: ['a', 'b'], folderIds: [], size: 3 };
    expect(activityDetail(row({ metadata: detail }), named)).toBe('to: Shots, assetIds: 2, size: 3');
  });

  it('writes CSV with quoting and with formulas kept as text', () => {
    const csv = activityCsv([row({ metadata: { name: '=HYPERLINK("x")', size: 3 }, ip: '1.2.3.4' })], index);
    const [head, line] = csv.trimEnd().split('\r\n');
    expect(head).toBe('when,action,type,item,item_id,detail,ip,user_agent');
    expect(line).toBe('2026-12-10T08:00:00Z,upload,asset,"\'=HYPERLINK(""x"")",,size: 3,1.2.3.4,');
  });
});
