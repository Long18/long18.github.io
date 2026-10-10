import { useEffect, useRef, useState } from 'react';
import { Play } from 'runeicons-react';

import type { ResolvedProjectMedia } from '../../content/snapshot/group-project-page';
import { clientLabel } from './client-labels';
import { isVideoFile } from './media-steps';

/** An embed is a poster until pressed; nothing loads before the press. */
export function EmbedPoster({ media, locale }: { media: ResolvedProjectMedia; locale: 'en' | 'vi' }) {
  const [pressed, setPressed] = useState(false);
  const player = useRef<HTMLVideoElement & HTMLIFrameElement>(null);
  const url = media.asset_path ?? '';
  const name = media.caption || media.alt || clientLabel(locale, 'play');
  useEffect(() => {
    if (pressed) player.current?.focus();
  }, [pressed]);
  if (pressed) {
    return isVideoFile(url) ? (
      <video ref={player} src={url} aria-label={name} controls autoPlay playsInline />
    ) : (
      <iframe ref={player} src={url} title={name} allow="autoplay; fullscreen; picture-in-picture" allowFullScreen />
    );
  }
  return (
    <>
      {media.poster_path ? <img className="ink-photo" src={media.poster_path} alt="" loading="lazy" /> : null}
      <button className="embed__play" type="button" onClick={() => setPressed(true)}>
        <span aria-hidden="true">
          <Play size={24} />
        </span>
        <span className="label">{name}</span>
      </button>
    </>
  );
}
