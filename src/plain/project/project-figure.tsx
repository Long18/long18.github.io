import type { CSSProperties } from 'react';

import type { ResolvedProjectMedia } from '../../content/snapshot/group-project-page';
import { MediaFrame } from './media-frame';
import { figureShape } from './media-steps';

/** A framed picture with its caption; on the project page it opens in the viewer. */
export function ProjectFigure({
  media,
  locale,
  block,
}: {
  media: ResolvedProjectMedia;
  locale: 'en' | 'vi';
  block?: boolean;
}) {
  const drifts = media.speed === 'slow' || media.speed === 'medium' || media.speed === 'fast' || media.speed === 'counter';
  const shape = figureShape(media.width, media.height, { block: Boolean(block), drifts });
  const { bleed } = shape;
  const figureClass = [block ? 'block figure' : 'figure', shape.tall ? 'is-tall' : ''].filter(Boolean).join(' ');
  return (
    <figure
      className={figureClass}
      style={shape.tall && media.width && media.height ? ({ '--ratio': media.width / media.height } as CSSProperties) : undefined}
      data-speed={bleed ? undefined : media.speed}
      data-arrive=""
    >
      <MediaFrame
        media={media}
        soon=""
        locale={locale}
        className={bleed ? 'bleed' : undefined}
        drift={bleed ? media.speed : undefined}
        style={shape.aspect ? { aspectRatio: shape.aspect } : undefined}
      />
      {media.caption || media.alt ? <figcaption className="caption">{media.caption || media.alt}</figcaption> : null}
    </figure>
  );
}
