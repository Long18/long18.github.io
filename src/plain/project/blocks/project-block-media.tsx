import type { ResolvedProjectBlock } from '../../../content/snapshot/group-project-page';
import type { Locale } from '../../../i18n';
import type { FigureCounter } from '../project-figure-counter';
import { ProjectFigurePlaceholder } from './project-figure-placeholder';

export type ProjectBlockMediaProps = {
  locale: Locale;
  block: ResolvedProjectBlock;
  counter: FigureCounter;
};

export function ProjectBlockMedia({ locale, block, counter }: ProjectBlockMediaProps) {
  const media = block.media[0];
  if (!media) {
    return null;
  }
  return (
    <div
      className={`project-page__block project-page__block--media${
        block.width === 'narrow' ? ' project-page__block--narrow' : ''
      }`}
    >
      <ProjectFigurePlaceholder
        locale={locale}
        media={media}
        counter={counter}
        narrow={block.width === 'narrow'}
      />
    </div>
  );
}