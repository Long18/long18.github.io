import { fireEvent, render } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const track = vi.hoisted(() => ({ trackEvent: vi.fn() }));
vi.mock('../../src/analytics/track', () => ({ trackEvent: track.trackEvent, onTrackEvent: () => () => {} }));

import { MediaFrame } from '../../src/plain/project/media-frame';
import { useProjectMediaTracking } from '../../src/plain/project/use-project-media-tracking';

const media = (id: string, kind: string, asset_path: string) =>
  ({ id, kind, asset_path, poster_path: null, playback: 'loop', alt: 'A', caption: 'C', width: null, height: null }) as never;

function Page() {
  useProjectMediaTracking('jewel-sort');
  return (
    <>
      <MediaFrame media={media('m1', 'image', '/a.png')} soon="" locale="en" />
      <MediaFrame media={media('m2', 'embed', 'https://www.youtube.com/embed/x')} soon="" locale="en" />
    </>
  );
}

beforeEach(() => track.trackEvent.mockClear());

describe('project media tracking', () => {
  it('reports opening a picture with the project slug and media id, the media rule subject', () => {
    const { container } = render(<Page />);
    fireEvent.click(container.querySelector('[data-media-id="m1"] .open')!);
    expect(track.trackEvent).toHaveBeenCalledWith({
      event_name: 'project_media_opened',
      event_category: 'interaction',
      properties: { project_id: 'jewel-sort', media_id: 'm1' },
    });
  });

  it('reports pressing play on an embed as trying the project', () => {
    const { container } = render(<Page />);
    fireEvent.click(container.querySelector('[data-media-id="m2"] .embed__play span')!);
    expect(track.trackEvent).toHaveBeenCalledWith({
      event_name: 'project_embed_played',
      event_category: 'interaction',
      properties: { project_id: 'jewel-sort', media_id: 'm2' },
    });
  });

  it('marks media with its id only on the project page, not on cards', () => {
    const { container } = render(<MediaFrame media={media('m3', 'image', '/b.png')} soon="" still />);
    expect(container.querySelector('[data-media-id]')).toBeNull();
  });
});
