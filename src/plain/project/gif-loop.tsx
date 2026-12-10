import { useEffect, useRef, useState } from 'react';
import { Pause, Play } from 'runeicons-react';

import { MediaLoadReveal } from '../../components/media-load-reveal/media-load-reveal';
import type { ResolvedProjectMedia } from '../../content/snapshot/group-project-page';
import { clientLabel } from './client-labels';
import { motionAllowed } from './media-steps';

/**
 * A GIF that moves by itself: the file is requested only near the viewport.
 * Far away, or when paused, the poster returns. Reduced motion waits for Play.
 */
export function GifLoop({ media, locale }: { media: ResolvedProjectMedia; locale: 'en' | 'vi' }) {
  const ref = useRef<HTMLImageElement>(null);
  const userPaused = useRef(false);
  const [playing, setPlaying] = useState(false);
  const gif = media.asset_path ?? '';
  const poster = media.poster_path || gif;

  useEffect(() => {
    const image = ref.current;
    if (!image || typeof IntersectionObserver === 'undefined') return;
    const near = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !userPaused.current && motionAllowed()) {
          image.src = gif;
          setPlaying(true);
        } else if (!entry.isIntersecting) {
          image.src = poster;
          setPlaying(false);
        }
      },
      { rootMargin: '25% 0px' },
    );
    near.observe(image);
    return () => near.disconnect();
  }, [gif, poster]);

  const toggle = () => {
    const image = ref.current;
    if (!image) return;
    userPaused.current = playing;
    image.src = playing ? poster : gif;
    setPlaying(!playing);
  };
  const Icon = playing ? Pause : Play;
  return (
    <>
      <MediaLoadReveal seed={media.id}>
        <img
          className="ink-photo"
          ref={ref}
          src={poster}
          alt={media.alt}
          data-gif={gif}
          width={media.width ?? undefined}
          height={media.height ?? undefined}
        />
      </MediaLoadReveal>
      <button className="playpause ink-pill" type="button" aria-label={clientLabel(locale, playing ? 'pause' : 'play')} onClick={toggle}>
        <Icon size={16} aria-hidden="true" />
      </button>
    </>
  );
}
