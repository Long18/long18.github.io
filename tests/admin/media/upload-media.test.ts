import { describe, expect, it, vi } from 'vitest';

import { deleteStorageObjects, uploadToMediaBucket } from '../../../src/admin/media/upload-media';

describe('uploadToMediaBucket', () => {
  it('uploads with upsert', async () => {
    const upload = vi.fn().mockResolvedValue({ error: null });
    const client = {
      storage: { from: () => ({ upload }) },
    } as unknown as import('@supabase/supabase-js').SupabaseClient;
    const err = await uploadToMediaBucket(client, 'p1/cover/x.png', new Blob(['x']));
    expect(err).toBe(null);
    expect(upload).toHaveBeenCalledWith('p1/cover/x.png', expect.any(Blob), { upsert: true });
  });
});

describe('deleteStorageObjects', () => {
  it('skips empty paths', async () => {
    const remove = vi.fn();
    const client = {
      storage: { from: () => ({ remove }) },
    } as unknown as import('@supabase/supabase-js').SupabaseClient;
    await deleteStorageObjects(client, []);
    expect(remove).not.toHaveBeenCalled();
  });
});