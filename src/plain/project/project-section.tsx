import type { ResolvedProjectSection } from '../../content/snapshot/group-project-page';
import type { Locale } from '../../i18n';
import type { FigureCounter } from './project-figure-counter';
import { ProjectBlock } from './blocks/project-block';

export type ProjectSectionProps = {
  locale: Locale;
  section: ResolvedProjectSection;
  index: number;
  counter: FigureCounter;
};

export function ProjectSection({
  locale,
  section,
  index,
  counter,
}: ProjectSectionProps) {
  if (section.blocks.length === 0) {
    return null;
  }
  const sectionLabel = String(index + 1).padStart(2, '0');
  return (
    <section
      className="project-page__section"
      id={section.slug}
      aria-labelledby={`section-${section.slug}`}
    >
      <h2 id={`section-${section.slug}`} className="project-page__section-title">
        <span className="project-page__section-index">{sectionLabel}</span>
        {section.title}
      </h2>
      <div className="project-page__section-body">
        {section.blocks.map((block) => (
          <ProjectBlock
            key={block.id}
            locale={locale}
            block={block}
            counter={counter}
          />
        ))}
      </div>
    </section>
  );
}