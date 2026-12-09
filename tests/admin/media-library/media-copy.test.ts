import type { SupabaseClient } from '@supabase/supabase-js';
import { describe, expect, it, vi } from 'vitest';

import { copyItems } from '../../../src/admin/media-library/data/media-copy';

function fakeClient(failFrom: string) {
  const copy = vi.fn(async (from: string, to: string) => ({
    error: from === failFrom ? { message: `no ${to}` } : null,
  }));
  const rpc = vi.fn(async (fn: string, args: Record<string, unknown>) => {
    if (fn === 'media_copy_begin') {
      return {
        data: {
          skipped: 1,
          copies: [
            { asset_id: 'n1', from: 'a.png', to: 'n1/1.png', thumb_from: 'a-thumb', thumb_to: 'n1/thumb.webp' },
            { asset_id: 'n2', from: 'b.png', to: 'n2/1.png', thumb_from: null, thumb_to: null },
          ],
        },
        error: null,
      };
    }
    return { data: (args.p_asset_ids as string[]).length, error: null };
  });
  const client = { rpc, storage: { from: () => ({ copy }) } } as unknown as SupabaseClient;
  return { client, rpc, copy };
}

describe('copyItems', () => {
  it('copies each object and its thumbnail, and confirms only the copies that landed', async () => {
    const { client, rpc, copy } = fakeClient('b.png');
    const result = await copyItems(client, { folderIds: [], assetIds: ['a', 'b'] }, null, 'keep_both');
    expect(copy.mock.calls.map(([from, to]) => `${from}>${to}`)).toEqual([
      'a.png>n1/1.png',
      'a-thumb>n1/thumb.webp',
      'b.png>n2/1.png',
    ]);
    expect(rpc).toHaveBeenLastCalledWith('media_copy_finalize', { p_asset_ids: ['n1'] });
    expect(result).toEqual({ copied: 1, failed: 1, skipped: 1 });
  });
});
