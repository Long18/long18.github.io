import type { ResolvedProjectBlock } from '../../../content/snapshot/group-project-page';
import type { Locale } from '../../../i18n';
import type { FigureCounter } from '../project-figure-counter';
import { ProjectFigurePlaceholder } from './project-figure-placeholder';

export type ProjectBlockGalleryProps = {
  locale: Locale;
  block: ResolvedProjectBlock;
  counter: FigureCounter;
};

export function ProjectBlockGallery({ locale, block, counter }: ProjectBlockGalleryProps) {
  if (block.media.length === 0) {
    return null;
  }
  const arrangement = block.arrangement ?? 'row';
  return (
    <div
      className={`project-page__gallery project-page__gallery--${arrangement}`}
    >
      {block.media.map((media) => (
        <ProjectFigurePlaceholder
          key={media.id}
          locale={locale}
          media={media}
          counter={counter}
        />
      ))}
    </div>
  );
}