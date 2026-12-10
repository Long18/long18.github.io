import { MediaLoadReveal } from '../../components/media-load-reveal/media-load-reveal';
import type { ViewKind } from './media-steps';

export type ViewItem = { kind: ViewKind; src: string; poster: string; caption: string };

/** The viewer's picture: a still, or a video that loops when it is a clip. */
export function ViewerStage({ item, motion }: { item: ViewItem; motion: boolean }) {
  if (item.kind === 'image') {
    return (
      <MediaLoadReveal seed={item.src}>
        <img className="ink-photo" src={item.src} alt={item.caption} />
      </MediaLoadReveal>
    );
  }
  return (
    <MediaLoadReveal seed={item.src}>
      <video
        className="ink-photo"
        key={item.src}
        src={item.src}
        poster={item.poster || undefined}
        aria-label={item.caption}
        controls
        playsInline
        loop={item.kind !== 'video-controls'}
        muted={item.kind !== 'video-controls'}
        autoPlay={motion}
      />
    </MediaLoadReveal>
  );
}
