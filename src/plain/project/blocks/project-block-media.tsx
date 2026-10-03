import type { ResolvedProjectBlock } from '../../../content/snapshot/group-project-page';
import type { Locale } from '../../../i18n';
import type { FigureCounter } from '../project-figure-counter';
import { mediaBlockDriftSpeed } from '../project-gallery-speed';
import { ProjectFigure } from './project-figure';

export type ProjectBlockMediaProps = {
  locale: Locale;
  block: ResolvedProjectBlock;
  counter: FigureCounter;
};

function mediaFrameClass(block: ResolvedProjectBlock): string {
  const parts = ['project-page__frame'];
  if (block.width === 'narrow') {
    parts.push('project-page__frame--narrow');
  }
  if (block.motion === 'drift' && block.width !== 'narrow') {
    parts.push('project-page__frame--bleed');
  }
  return parts.join(' ');
}

export function ProjectBlockMedia({ locale, block, counter }: ProjectBlockMediaProps) {
  const media = block.media[0];
  if (!media) {
    return null;
  }
  const number = counter.next();
  const driftSpeed = mediaBlockDriftSpeed(media.speed, block.motion);
  const frameStyle =
    media.width && media.height ? { aspectRatio: `${media.width} / ${media.height}` } : undefined;

  return (
    <div
      className={`project-page__block project-page__block--media${
        block.width === 'narrow' ? ' project-page__block--narrow' : ''
      }`}
    >
      <ProjectFigure
        locale={locale}
        media={media}
        number={number}
        frameClassName={mediaFrameClass(block)}
        frameStyle={frameStyle}
        imageDriftSpeed={driftSpeed}
        arrive
      />
    </div>
  );
}