import { fireEvent, render } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import type { ProjectMediaRow } from '../../src/content/schema';
import { MediaFieldCompact } from '../../src/admin/media/media-field-compact';
import { isPastedImageUrl } from '../../src/admin/media/media-kind';

const BANNER =
  'https://puoxwtvjchihwjgnstpg.supabase.co/storage/v1/object/public/media/portfolio/v4/music-night/Banner.jpg';

const row = {
  id: 'pm-hero',
  project_id: 'p1',
  slot: 'hero',
  block_id: null,
  kind: 'image',
  path: BANNER,
  url: null,
  poster_path: null,
  playback: null,
  alt: { en: 'Banner', vi: 'Banner' },
  caption: { en: '', vi: '' },
  width: 1920,
  height: 1080,
  speed: 'still',
  sort: 1,
} as ProjectMediaRow;

const ok = { altEn: 'ok', altVi: 'ok', poster: 'ok', playback: 'ok', embedHost: 'ok', fileSize: 'ok', posterSize: 'ok' } as const;

describe('isPastedImageUrl', () => {
  it('accepts a public image link', () => {
    expect(isPastedImageUrl(BANNER)).toBe(true);
    expect(isPastedImageUrl(`${BANNER}?v=2`)).toBe(true);
  });

  it('rejects video hosts and non-image links', () => {
    expect(isPastedImageUrl('https://www.youtube.com/watch?v=abc')).toBe(false);
    expect(isPastedImageUrl('https://example.com/page')).toBe(false);
  });
});

describe('MediaFieldCompact with media', () => {
  it('replaces the media when a file is dropped on it', () => {
    const onFiles = vi.fn();
    const { container } = render(
      <MediaFieldCompact
        row={row}
        pending={{}}
        validation={ok}
        onRowChange={vi.fn()}
        onPendingChange={vi.fn()}
        onFiles={onFiles}
        onPasteUrl={vi.fn()}
      />,
    );
    const file = new File(['x'], 'banner.jpg', { type: 'image/jpeg' });
    fireEvent.drop(container.querySelector('.media-form')!, { dataTransfer: { files: [file] } });
    expect(onFiles).toHaveBeenCalledWith([file]);
  });

  it('shows the saved picture so gallery and cover are not an empty drop zone', () => {
    const { container } = render(
      <MediaFieldCompact
        row={row}
        pending={{}}
        validation={ok}
        onRowChange={vi.fn()}
        onPendingChange={vi.fn()}
        onFiles={vi.fn()}
        onPasteUrl={vi.fn()}
      />,
    );
    const img = container.querySelector('img');
    expect(img).not.toBeNull();
    expect(img?.getAttribute('src')).toBe(BANNER);
    expect(container.querySelector('.drop')).toBeNull();
  });
});
