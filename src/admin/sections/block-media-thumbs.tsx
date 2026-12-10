import { MediaLoadReveal } from '../../components/media-load-reveal/media-load-reveal';
import type { ProjectMediaRow } from '../../content/schema';

import { blockMediaThumbSrcs } from './block-media-thumb-srcs';

export function BlockMediaThumbs({
  media,
  blockId,
  total,
}: {
  media: ProjectMediaRow[];
  blockId: string;
  total: number;
}) {
  const srcs = blockMediaThumbSrcs(media, blockId);
  if (srcs.length === 0) return null;
  const extra = total > srcs.length ? total - srcs.length : 0;
  return (
    <span className="block__thumbs" aria-hidden>
      {srcs.map((src) => (
        <MediaLoadReveal key={src} seed={src}>
          <img src={src} alt="" />
        </MediaLoadReveal>
      ))}
      {extra > 0 ? <span className="block__thumbs-more">+{extra}</span> : null}
    </span>
  );
}
