import type { ResolvedProjectBlock } from '../../../content/snapshot/group-project-page';
import type { Locale } from '../../../i18n';
import type { FigureCounter } from '../project-figure-counter';
import { ProjectBlockCards } from './project-block-cards';
import { ProjectBlockEmbed } from './project-block-embed';
import { ProjectBlockGallery } from './project-block-gallery';
import { ProjectBlockMedia } from './project-block-media';
import { ProjectBlockQuote } from './project-block-quote';
import { ProjectBlockStats } from './project-block-stats';
import { ProjectBlockText } from './project-block-text';

export type ProjectBlockProps = {
  locale: Locale;
  block: ResolvedProjectBlock;
  counter: FigureCounter;
};

export function ProjectBlock({ locale, block, counter }: ProjectBlockProps) {
  switch (block.kind) {
    case 'text':
      return <ProjectBlockText locale={locale} block={block} />;
    case 'cards':
      return <ProjectBlockCards locale={locale} block={block} />;
    case 'stats':
      return <ProjectBlockStats locale={locale} block={block} />;
    case 'quote':
      return <ProjectBlockQuote locale={locale} block={block} />;
    case 'embed':
      return <ProjectBlockEmbed locale={locale} block={block} counter={counter} />;
    case 'media':
      return <ProjectBlockMedia locale={locale} block={block} counter={counter} />;
    case 'gallery':
      return <ProjectBlockGallery locale={locale} block={block} counter={counter} />;
    default:
      return null;
  }
}