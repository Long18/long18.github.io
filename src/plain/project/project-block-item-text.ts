import type { ProjectBlockRow } from '../../content/schema/project-block';
import type { Locale } from '../../i18n';
import { resolveI18n } from '../../content/snapshot/resolve-i18n';

type CardItem = Extract<ProjectBlockRow['items'][number], { title: unknown }>;
type StatItem = Extract<ProjectBlockRow['items'][number], { figure: string }>;

export function isStatItem(
  item: ProjectBlockRow['items'][number],
): item is StatItem {
  return 'figure' in item;
}

export function resolveCardItem(item: CardItem, locale: Locale) {
  return {
    title: resolveI18n(item.title, locale),
    text: item.text ? resolveI18n(item.text, locale) : '',
  };
}

export function resolveStatItem(item: StatItem, locale: Locale) {
  return {
    figure: item.figure,
    caption: item.caption ? resolveI18n(item.caption, locale) : '',
  };
}