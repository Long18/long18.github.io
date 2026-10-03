import type { ResolvedProjectBlock } from '../../../content/snapshot/group-project-page';
import type { Locale } from '../../../i18n';
import type { FigureCounter } from '../project-figure-counter';
import { ProjectFigureEmbed } from './project-figure-embed';

export type ProjectBlockEmbedProps = {
  locale: Locale;
  block: ResolvedProjectBlock;
  counter: FigureCounter;
};

export function ProjectBlockEmbed({ locale, block, counter }: ProjectBlockEmbedProps) {
  const media = block.media[0];
  if (!media) {
    return null;
  }
  return (
    <div className="project-page__block project-page__block--embed">
      <ProjectFigureEmbed
        locale={locale}
        media={media}
        number={counter.next()}
        frameClassName="project-page__frame project-page__frame--narrow"
        arrive
      />
    </div>
  );
}