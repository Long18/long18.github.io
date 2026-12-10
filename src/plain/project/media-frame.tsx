import { ArrowUpRight } from 'runeicons-react';
import { PillIcon } from '../works/pill-icon';
import type { CSSProperties, ReactNode } from 'react';

import { MediaLoadReveal } from '../../components/media-load-reveal/media-load-reveal';
import { coverAssetPathForDevice } from '../../content/cover-platform';
import type { ResolvedProjectMedia } from '../../content/snapshot/group-project-page';
import { clientLabel } from './client-labels';
import { EmbedPoster } from './embed-poster';
import { GifLoop } from './gif-loop';
import { LoopVideo } from './loop-video';
import { viewKind, type ViewKind } from './media-steps';

/** One framed picture: image, looping or controlled video, an embed link, or a Coming soon poster. */
export function MediaFrame({
  media,
  soon,
  className,
  still = false,
  eager = false,
  locale,
  drift,
  style,
  children,
}: {
  media: ResolvedProjectMedia | null;
  soon: string;
  className?: string;
  /** Show only a still (poster or image), e.g. on cards. */
  still?: boolean;
  /** Load at once. Cards on a 3D floor are never reported as visible by lazy loading, so they would stay blank. */
  eager?: boolean;
  /** Project page: opens in the media viewer, loops get Play and Pause, embeds wait for a press. */
  locale?: 'en' | 'vi';
  /** Named speed on a full-bleed still: the image drifts inside the frame. */
  drift?: string;
  style?: CSSProperties;
  children?: ReactNode;
}) {
  const cls = className ? `frame ${className}` : 'frame';
  const path = coverAssetPathForDevice(media?.asset_path ?? null);
  if (!media || !path) {
    return (
      <div className={cls}>
        <div className="poster-soon label">{soon}</div>
        {children}
      </div>
    );
  }
  const moving = media.kind === 'video' || media.kind === 'animation';
  const loop = media.playback !== 'controls';
  const caption = media.caption || media.alt;
  const kind = locale && !still ? viewKind(media) : null;
  const badge = kind ? badgeKey(kind) : null;
  let body: ReactNode;
  if (media.kind === 'embed') {
    body = locale ? (
      <EmbedPoster media={media} locale={locale} />
    ) : (
      <a className="frame__embed label" href={path} rel="noopener">
        {media.alt || media.caption || path} <PillIcon icon={ArrowUpRight} />
      </a>
    );
  } else if (moving && still) {
    body = media.poster_path ? (
      <MediaLoadReveal seed={media.id}>
        <img className="ink-photo" src={media.poster_path} alt={media.alt} loading={eager ? 'eager' : 'lazy'} />
      </MediaLoadReveal>
    ) : null;
  } else if (media.kind === 'animation' && locale) {
    body = <GifLoop media={media} locale={locale} />;
  } else if (moving && loop && locale) {
    body = <LoopVideo media={media} locale={locale} />;
  } else if (moving) {
    body = (
      <MediaLoadReveal seed={media.id}>
        <video
          className="ink-photo"
          src={path}
          poster={media.poster_path ?? undefined}
          aria-label={media.alt || undefined}
          controls={!loop}
          loop={loop}
          muted={loop}
          autoPlay={loop}
          playsInline
          preload="none"
        />
      </MediaLoadReveal>
    );
  } else {
    body = (
      <MediaLoadReveal seed={media.id}>
        <img
          className="ink-photo"
          src={path}
          alt={media.alt}
          width={media.width ?? undefined}
          height={media.height ?? undefined}
          loading={eager ? 'eager' : 'lazy'}
          data-speed={drift}
        />
      </MediaLoadReveal>
    );
  }
  const view = kind
    ? {
        'data-view': '',
        'data-src': path,
        'data-poster': media.poster_path ?? undefined,
        'data-caption': caption,
        'data-view-kind': kind,
      }
    : {};
  return (
    <div className={cls} data-kind={media.kind} data-media-id={locale && !still ? media.id : undefined} style={style} {...view}>
      {body ?? <div className="poster-soon label">{soon}</div>}
      {badge && locale ? <span className="badge ink-card label">{clientLabel(locale, badge)}</span> : null}
      {kind && locale && media.kind !== 'embed' ? (
        <button className="open" type="button" aria-label={`${clientLabel(locale, 'view')}: ${caption}`} />
      ) : null}
      {children}
    </div>
  );
}

function badgeKey(kind: ViewKind): 'gif' | 'clip' | 'video' | null {
  if (kind === 'gif') return 'gif';
  if (kind === 'video') return 'clip';
  if (kind === 'video-controls') return 'video';
  return null;
}
