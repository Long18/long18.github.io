import type { CSSProperties } from 'react';

import type { ResolvedProjectMedia } from '../../../content/snapshot/group-project-page';
import type { Locale } from '../../../i18n';
import {
  mediaAssetSrc,
  mediaDimensions,
  mediaPosterSrc,
  viewerKindForMedia,
} from '../project-media-view';
import { ProjectFigureShell } from './project-figure-shell';

export type ProjectFigureImageProps = {
  locale: Locale;
  media: ResolvedProjectMedia;
  number: number;
  frameClassName: string;
  frameStyle?: CSSProperties;
  imageDriftSpeed?: string | null;
  driftOnFigure?: boolean;
  speed?: string | null;
  arrive?: boolean;
};

export function ProjectFigureImage({
  locale,
  media,
  number,
  frameClassName,
  frameStyle,
  imageDriftSpeed,
  driftOnFigure,
  speed,
  arrive,
}: ProjectFigureImageProps) {
  const { width, height } = mediaDimensions(media);
  const src = mediaAssetSrc(media);

  return (
    <ProjectFigureShell
      locale={locale}
      number={number}
      caption={media.caption}
      frameClassName={frameClassName}
      frameStyle={frameStyle}
      viewKind={viewerKindForMedia(media)}
      viewSrc={src}
      viewPoster={mediaPosterSrc(media)}
      viewCaption={media.alt || media.caption}
      driftOnFrame={driftOnFigure}
      speed={speed}
      arrive={arrive}
    >
      <img
        src={src}
        alt={media.alt}
        width={width}
        height={height}
        loading="lazy"
        decoding="async"
        data-speed={imageDriftSpeed ?? undefined}
      />
    </ProjectFigureShell>
  );
}