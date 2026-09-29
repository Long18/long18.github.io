import type { ResolvedProjectSection } from '../../content/snapshot/group-project-page';
import type { Locale } from '../../i18n';
import { t } from '../../i18n';
import { PlainOptionalText } from '../plain-optional-text';
import type { FigureCounter } from './project-figure-counter';
import { ProjectSection } from './project-section';

export type ProjectSectionsProps = {
  locale: Locale;
  sections: ResolvedProjectSection[];
  counter: FigureCounter;
};

export function ProjectSections({ locale, sections, counter }: ProjectSectionsProps) {
  if (sections.length === 0) {
    return (
      <section
        className="project-page__section"
        id="the-story"
        aria-labelledby="section-the-story"
      >
        <h2 id="section-the-story" className="project-page__section-title">
          {t(locale, 'plain.project.story.title')}
        </h2>
        <p className="project-page__story-empty">
          <PlainOptionalText locale={locale} value="" />
        </p>
      </section>
    );
  }

  const published = sections.filter((section) => section.blocks.length > 0);

  return (
    <div className="project-page__sections">
      {published.map((section, index) => (
        <ProjectSection
          key={section.id}
          locale={locale}
          section={section}
          index={index}
          counter={counter}
        />
      ))}
    </div>
  );
}