import type { ResolvedProjectSection } from '../../content/snapshot/group-project-page';
import type { Locale } from '../../i18n';
import { t } from '../../i18n';

export type ProjectSectionChipsProps = {
  locale: Locale;
  sections: ResolvedProjectSection[];
};

export function ProjectSectionChips({ locale, sections }: ProjectSectionChipsProps) {
  if (sections.length === 0) {
    return null;
  }
  return (
    <ul
      className="project-page__chips"
      aria-label={t(locale, 'plain.project.chips.aria')}
    >
      {sections.map((section) => (
        <li key={section.id}>
          <a className="project-page__chip" href={`#${section.slug}`}>
            {section.title}
          </a>
        </li>
      ))}
    </ul>
  );
}