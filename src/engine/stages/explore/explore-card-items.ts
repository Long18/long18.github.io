import type { CardItem } from '../../../components/cards/card-item';
import { cardFromProject } from '../../../components/cards/card-from-project';
import type { ContentSnapshot } from '../../../content/snapshot/build-snapshot';
import type { SnapshotLocale } from '../../../content/snapshot/resolve-i18n';
import { translate } from '../../../i18n/messages';
import { newestFirst } from './explore-order';

/** Published projects as cards, newest first like the list view, and the category order the suits follow. */
export function exploreCardItems(snapshot: ContentSnapshot, locale: SnapshotLocale): { items: CardItem[]; order: string[] } {
  const base = locale === 'vi' ? '/vi' : '';
  const categories = snapshot.categories.filter((category) => category.published).sort((a, b) => a.sort - b.sort);
  const items = newestFirst(snapshot.projects.filter((project) => project.published)).map((project) => {
    const category = categories.find((row) => row.id === project.category_id);
    return cardFromProject(project, {
      href: `${base}/projects/${project.slug}/`,
      category: category?.label ?? '',
      categorySlug: category?.slug ?? '',
      year: (project.ended_on ?? project.started_on).slice(0, 4),
      role: project.role || translate(locale, 'hud.dock.comingSoon'),
    });
  });
  return { items, order: categories.map((category) => category.slug) };
}
