import { useEffect } from 'react';

import { trackEvent } from '../../analytics/track';

/**
 * Reports opening a picture (`project_media_opened`) and pressing play on an embed (`project_embed_played`) with the
 * project slug and the frame's `data-media-id`: the subjects of the media and "Try it" XP rules (progression doc § 6).
 */
export function useProjectMediaTracking(slug: string): void {
  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      const target = event.target as Element | null;
      const control = target?.closest?.('.open, .embed__play');
      const mediaId = control?.closest<HTMLElement>('[data-media-id]')?.dataset.mediaId;
      if (!control || !mediaId) return;
      trackEvent({
        event_name: control.classList.contains('open') ? 'project_media_opened' : 'project_embed_played',
        event_category: 'interaction',
        properties: { project_id: slug, media_id: mediaId },
      });
    };
    document.addEventListener('click', onClick);
    return () => document.removeEventListener('click', onClick);
  }, [slug]);
}
