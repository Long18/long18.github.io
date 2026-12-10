import { useEffect, useRef, useState } from 'react';
import { Pause, Play } from 'runeicons-react';

import { MediaLoadReveal } from '../../components/media-load-reveal/media-load-reveal';
import type { ResolvedProjectMedia } from '../../content/snapshot/group-project-page';
import { clientLabel } from './client-labels';
import { motionAllowed } from './media-steps';

function startVideo(video: HTMLVideoElement, path: string): true {
  if (!video.getAttribute('src')) video.src = path;
  video.play().catch(() => {});
  return true;
}

function stopVideo(video: HTMLVideoElement): false {
  video.pause();
  return false;
}

/**
 * A clip that moves by itself: the file is requested only near the viewport, it pauses when far,
 * and a pause pressed by the visitor holds. Reduced motion or data saver: it waits for Play.
 */
export function LoopVideo({ media, locale }: { media: ResolvedProjectMedia; locale: 'en' | 'vi' }) {
  const ref = useRef<HTMLVideoElement>(null);
  const userPaused = useRef(false);
  const [playing, setPlaying] = useState(false);
  const path = media.asset_path ?? '';

  useEffect(() => {
    const video = ref.current;
    if (!video || typeof IntersectionObserver === 'undefined') return;
    const near = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !userPaused.current && motionAllowed()) setPlaying(startVideo(video, path));
        else if (!entry.isIntersecting) setPlaying(stopVideo(video));
      },
      { rootMargin: '25% 0px' },
    );
    near.observe(video);
    return () => near.disconnect();
  }, [path]);

  const toggle = () => {
    const video = ref.current;
    if (!video) return;
    userPaused.current = playing;
    setPlaying(playing ? stopVideo(video) : startVideo(video, path));
  };
  const Icon = playing ? Pause : Play;
  return (
    <>
      <MediaLoadReveal seed={media.id}>
        <video
          className="ink-photo"
          ref={ref}
          data-loop=""
          data-src={path}
          poster={media.poster_path ?? undefined}
          aria-label={media.alt || undefined}
          muted
          loop
          playsInline
          preload="none"
        />
      </MediaLoadReveal>
      <button
        className="playpause ink-pill"
        type="button"
        aria-label={clientLabel(locale, playing ? 'pause' : 'play')}
        onClick={toggle}
      >
        <Icon size={16} aria-hidden="true" />
      </button>
    </>
  );
}
