import type { ProjectBlockKind, ProjectBlockRow, ProjectSectionRow } from '../../content/schema';

import { galleryArrangementsForCount } from './gallery-arrangement';
import { nextSort } from './section-reorder';
import { anchorFromEnglishTitle } from './section-anchor';

export function newSectionRow(projectId: string, sections: ProjectSectionRow[]): ProjectSectionRow {
  const titleEn = 'New section';
  return {
    id: `draft-${crypto.randomUUID()}`,
    project_id: projectId,
    slug: anchorFromEnglishTitle(titleEn),
    title: { en: titleEn, vi: '' },
    sort: nextSort(sections),
  };
}

function emptyCardItems() {
  return [
    { title: { en: 'Card one', vi: '' }, text: { en: '', vi: '' } },
    { title: { en: 'Card two', vi: '' }, text: { en: '', vi: '' } },
  ];
}

function defaultItems(kind: ProjectBlockKind): ProjectBlockRow['items'] {
  if (kind === 'cards') return emptyCardItems();
  if (kind === 'stats') return [{ figure: '0', caption: { en: '', vi: '' } }];
  return [];
}

function blockMediaDefaults(kind: ProjectBlockKind): Pick<
  ProjectBlockRow,
  'width' | 'arrangement' | 'motion'
> {
  if (kind === 'media') {
    return { width: 'full', arrangement: null, motion: 'drift' };
  }
  if (kind === 'gallery') {
    const { preselected } = galleryArrangementsForCount(2);
    return { width: null, arrangement: preselected, motion: 'drift' };
  }
  return { width: null, arrangement: null, motion: null };
}

export function newBlockRow(
  sectionId: string,
  kind: ProjectBlockKind,
  blocksInSection: ProjectBlockRow[],
): ProjectBlockRow {
  return {
    id: `draft-${crypto.randomUUID()}`,
    section_id: sectionId,
    kind,
    heading: kind === 'text' ? { en: '', vi: '' } : null,
    body: kind === 'quote' || kind === 'text' ? { en: '', vi: '' } : null,
    items: defaultItems(kind),
    ...blockMediaDefaults(kind),
    sort: nextSort(blocksInSection),
  };
}