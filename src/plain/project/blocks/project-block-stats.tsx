import type { ResolvedProjectBlock } from '../../../content/snapshot/group-project-page';
import type { Locale } from '../../../i18n';
import { PlainOptionalText } from '../../plain-optional-text';
import { isStatItem, resolveStatItem } from '../project-block-item-text';

export type ProjectBlockStatsProps = {
  locale: Locale;
  block: ResolvedProjectBlock;
};

export function ProjectBlockStats({ locale, block }: ProjectBlockStatsProps) {
  const stats = block.items.filter(isStatItem).map((item) => resolveStatItem(item, locale));
  if (stats.length === 0) {
    return null;
  }
  return (
    <div className="project-page__stats">
      {stats.map((stat, index) => (
        <div key={index} className="project-page__stat">
          <span className="project-page__stat-value">{stat.figure}</span>
          <span className="project-page__stat-label">
            <PlainOptionalText locale={locale} value={stat.caption} />
          </span>
        </div>
      ))}
    </div>
  );
}