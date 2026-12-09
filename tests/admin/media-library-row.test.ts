import { describe, expect, it } from 'vitest';

import type { ProjectMediaRow } from '../../src/content/schema';
import { rowFromLibraryFile } from '../../src/admin/media/media-library-row';

const row = {
  id: 'pm',
  project_id: 'p1',
  slot: 'hero',
  block_id: null,
  kind: 'video',
  path: 'old',
  url: null,
  poster_path: 'old-poster',
  playback: 'controls',
  alt: { en: 'A' },
  caption: { en: '' },
  width: 1,
  height: 1,
  speed: 'still',
  sort: 1,
} as ProjectMediaRow;

const file = (mime: string) => ({ id: 'a', name: 'f', url: 'https://x/f', mime, width: 640, height: 360 });

describe('rowFromLibraryFile', () => {
  it('fills kind, URL and size from the chosen file and keeps alt text', () => {
    expect(rowFromLibraryFile(row, file('image/png'))).toMatchObject({
      kind: 'image',
      path: 'https://x/f',
      poster_path: null,
      playback: null,
      width: 640,
      alt: { en: 'A' },
    });
  });

  it('keeps a video poster and playback, and makes an animation its own poster', () => {
    expect(rowFromLibraryFile(row, file('video/mp4'))).toMatchObject({ poster_path: 'old-poster', playback: 'controls' });
    expect(rowFromLibraryFile(row, file('image/gif'))).toMatchObject({ kind: 'animation', poster_path: 'https://x/f' });
  });

  it('refuses a file a media field cannot show', () => {
    expect(rowFromLibraryFile(row, file('application/pdf'))).toBeNull();
  });
});
