import type { SupabaseClient } from '@supabase/supabase-js';
import { describe, expect, it, vi } from 'vitest';

import type { ProjectMediaRow } from '../../src/content/schema';
import { applyMediaPendingUpload } from '../../src/admin/media/save-project-media';

const PUBLIC = 'https://example.supabase.co/storage/v1/object/public/media/';

function fakeClient() {
  const upload = vi.fn(async () => ({ error: null }));
  const bucket = {
    upload,
    remove: vi.fn(async () => ({ error: null })),
    getPublicUrl: (path: string) => ({ data: { publicUrl: `${PUBLIC}${path}` } }),
  };
  return { client: { storage: { from: () => bucket } } as unknown as SupabaseClient, upload };
}

const row = {
  id: 'pm-hero',
  project_id: 'p1',
  slot: 'hero',
  block_id: null,
  kind: 'image',
  path: null,
  url: null,
  poster_path: null,
  playback: null,
  alt: { en: 'Banner' },
  caption: { en: '' },
  width: 1920,
  height: 1080,
  speed: 'still',
  sort: 1,
} as ProjectMediaRow;

describe('applyMediaPendingUpload', () => {
  it('stores the public URL of the uploaded file, as every other media row does', async () => {
    const { client, upload } = fakeClient();
    const file = new File(['x'], 'banner.jpg', { type: 'image/jpeg' });
    const { row: saved, error } = await applyMediaPendingUpload(client, row, { file: { file } }, null);

    expect(error).toBeNull();
    const key = (upload.mock.calls[0] as unknown[])[0] as string;
    expect(key).toMatch(/^p1\/hero\/.+\.jpg$/);
    expect(saved.path).toBe(`${PUBLIC}${key}`);
  });
});
