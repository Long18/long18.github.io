import type { SupabaseClient } from '@supabase/supabase-js';
import { describe, expect, it, vi } from 'vitest';

import type { ProjectMediaRow } from '../../src/content/schema';
import { MediaError } from '../../src/admin/media-library/data/media-error';
import { applyMediaPendingUpload } from '../../src/admin/media/save-project-media';

const PUBLIC = 'https://example.supabase.co/storage/v1/object/public/media/portfolio/assets/';

function fakeClient() {
  const remove = vi.fn(async () => ({ error: null }));
  return { client: { storage: { from: () => ({ remove }) } } as unknown as SupabaseClient, remove };
}

function fakeUploader() {
  return vi.fn(async (file: File) => ({
    id: file.name,
    name: file.name,
    url: `${PUBLIC}${file.name}/1`,
    mime: file.type,
    width: 64,
    height: 32,
  }));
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
  width: null,
  height: null,
  speed: 'still',
  sort: 1,
} as ProjectMediaRow;

describe('applyMediaPendingUpload', () => {
  it('points the row at the library file, with its size when the field had none', async () => {
    const { client } = fakeClient();
    const upload = fakeUploader();
    const file = new File(['x'], 'banner.jpg', { type: 'image/jpeg' });
    const { row: saved, error } = await applyMediaPendingUpload(client, row, { file: { file } }, upload);

    expect(error).toBeNull();
    expect(upload).toHaveBeenCalledWith(file, 'p1');
    expect(saved).toMatchObject({ kind: 'image', path: `${PUBLIC}banner.jpg/1`, width: 64, height: 32 });
  });

  it('uses an animation as its own poster and uploads a video poster as its own file', async () => {
    const { client } = fakeClient();
    const upload = fakeUploader();
    const gif = new File(['g'], 'loop.gif', { type: 'image/gif' });
    const animated = await applyMediaPendingUpload(client, row, { file: { file: gif, posterFile: gif } }, upload);
    expect(animated.row.poster_path).toBe(animated.row.path);
    expect(upload).toHaveBeenCalledTimes(1);

    const video = new File(['v'], 'clip.mp4', { type: 'video/mp4' });
    const still = new File(['p'], 'clip-poster.webp', { type: 'image/webp' });
    const withPoster = await applyMediaPendingUpload(client, row, { file: { file: video, posterFile: still } }, upload);
    expect(withPoster.row).toMatchObject({ kind: 'video', poster_path: `${PUBLIC}clip-poster.webp/1`, playback: 'loop' });
  });

  it('never deletes a file when media is removed: the library owns it', async () => {
    const { client, remove } = fakeClient();
    const saved = { ...row, path: `${PUBLIC}old/1`, poster_path: `${PUBLIC}old-poster/1` };
    const { row: cleared } = await applyMediaPendingUpload(client, saved, { cleared: true }, fakeUploader());
    expect(cleared.path).toBeNull();
    expect(remove).not.toHaveBeenCalled();
  });

  it('turns a refused upload into the library message', async () => {
    const { client } = fakeClient();
    const upload = vi.fn(async () => {
      throw new MediaError('too_large', null, 'too_large');
    });
    const file = new File(['x'], 'huge.png', { type: 'image/png' });
    const { error } = await applyMediaPendingUpload(client, row, { file: { file } }, upload);
    expect(error).toBe('This file is over the size limit for its type.');
  });
});
