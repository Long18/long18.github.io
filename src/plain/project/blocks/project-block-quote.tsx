import type { ResolvedProjectBlock } from '../../../content/snapshot/group-project-page';
import type { Locale } from '../../../i18n';
import { PlainOptionalText } from '../../plain-optional-text';
import { ProjectMarkdownParagraphs } from '../project-markdown-paragraphs';

export type ProjectBlockQuoteProps = {
  locale: Locale;
  block: ResolvedProjectBlock;
};

export function ProjectBlockQuote({ locale, block }: ProjectBlockQuoteProps) {
  return (
    <blockquote className="project-page__quote">
      <ProjectMarkdownParagraphs body={block.body} />
      {block.heading ? (
        <footer className="project-page__quote-by">
          <PlainOptionalText locale={locale} value={block.heading} />
        </footer>
      ) : null}
    </blockquote>
  );
}