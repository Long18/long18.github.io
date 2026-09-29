import type { ResolvedProjectSection } from '../../content/snapshot/group-project-page';
import type { Locale } from '../../i18n';
import { t } from '../../i18n';

export type ProjectSectionRailProps = {
  locale: Locale;
  sections: ResolvedProjectSection[];
};

export function ProjectSectionRail({ locale, sections }: ProjectSectionRailProps) {
  if (sections.length === 0) {
    return null;
  }
  return (
    <ol className="project-page__rail" aria-label={t(locale, 'plain.project.rail.aria')}>
      {sections.map((section) => (
        <li key={section.id}>
          <a href={`#${section.slug}`} aria-label={section.title} />
        </li>
      ))}
    </ol>
  );
}