import type { ResolvedProjectBlock } from '../../../content/snapshot/group-project-page';
import type { Locale } from '../../../i18n';
import { PlainOptionalText } from '../../plain-optional-text';
import { ProjectMarkdownParagraphs } from '../project-markdown-paragraphs';

export type ProjectBlockTextProps = {
  locale: Locale;
  block: ResolvedProjectBlock;
};

export function ProjectBlockText({ locale, block }: ProjectBlockTextProps) {
  return (
    <div className="project-page__block project-page__block--text">
      {block.heading ? (
        <h3 className="project-page__block-heading">
          <PlainOptionalText locale={locale} value={block.heading} />
        </h3>
      ) : null}
      <ProjectMarkdownParagraphs body={block.body} />
    </div>
  );
}