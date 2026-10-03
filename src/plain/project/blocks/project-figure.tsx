import type { CSSProperties } from 'react';

import type { ResolvedProjectMedia } from '../../../content/snapshot/group-project-page';
import type { Locale } from '../../../i18n';
import { ProjectFigureAnimation } from './project-figure-animation';
import { ProjectFigureEmbed } from './project-figure-embed';
import { ProjectFigureImage } from './project-figure-image';
import { ProjectFigureVideoControls } from './project-figure-video-controls';
import { ProjectFigureVideoLoop } from './project-figure-video-loop';

export type ProjectFigureProps = {
  locale: Locale;
  media: ResolvedProjectMedia;
  number: number;
  frameClassName?: string;
  frameStyle?: CSSProperties;
  imageDriftSpeed?: string | null;
  driftOnFigure?: boolean;
  speed?: string | null;
  arrive?: boolean;
};

const DEFAULT_FRAME = 'project-page__frame';

export function ProjectFigure({
  locale,
  media,
  number,
  frameClassName = DEFAULT_FRAME,
  frameStyle,
  imageDriftSpeed,
  driftOnFigure,
  speed,
  arrive,
}: ProjectFigureProps) {
  const shared = {
    locale,
    media,
    number,
    frameClassName,
    frameStyle,
    driftOnFigure,
    speed,
    arrive,
  };

  switch (media.kind) {
    case 'image':
      return <ProjectFigureImage {...shared} imageDriftSpeed={imageDriftSpeed} />;
    case 'animation':
      return <ProjectFigureAnimation {...shared} />;
    case 'video':
      if (media.playback === 'controls') {
        return <ProjectFigureVideoControls {...shared} />;
      }
      return <ProjectFigureVideoLoop {...shared} />;
    case 'embed':
      return <ProjectFigureEmbed {...shared} />;
    default:
      return null;
  }
}