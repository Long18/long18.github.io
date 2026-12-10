import type { PublishCheckFailure, PublishCheckTab } from './publish-checks';

import { projectsSectionsText } from './projects-sections-text';
export const projectsText = {
  sectionTitle: 'Projects',
  tabProjects: 'Projects',
  tabCategories: 'Categories',
  sectionIntro: 'Every project and the categories that file them.',
  listIntroBefore: 'Open a project to edit it. ',
  listIntroAfter: ' sets the order of the Works index, “N / 26” and the next project.',
  searchProjects: 'Search projects',
  categoriesIntro:
    'The filter chips of the Works index and Stage 5, in this order. A chip with no published project is not drawn (D23).',
  categoryLabelHint:
    'Shown on the chip with its count, and in a project’s eyebrow and hashtags.',
  categorySlugHint:
    'Kept in the address when the filter is chosen (W17). Made from the English label.',
  categoryProjectsNote: (publishedCount: number) =>
    publishedCount === 0
      ? 'No project uses it, so its chip is not drawn. It can be deleted.'
      : `${publishedCount} published project${publishedCount === 1 ? '' : 's'} use it: it can be unpublished, not deleted.`,
  categoriesHeading: (n: number) => `${n} categor${n === 1 ? 'y' : 'ies'}`,
  filterLabel: (label: string, n: number) => `${label} ${n}`,
  statusPublished: 'Published',
  statusDraft: 'Draft',
  noChip: 'No chip',
  loading: 'Loading…',
  loadError: 'Could not load records.',
  newProject: 'New project',
  newCategory: 'New category',
  reorder: 'Reorder',
  save: 'Save',
  discard: 'Discard changes',
  delete: 'Delete',
  close: 'Close',
  allCategories: 'All',
  categoryFilter: 'Category',
  emptyProjects: 'Nothing here yet.',
  emptyCategories: 'No categories yet.',
  confirmDeleteTitle: 'Delete this record?',
  confirmDeleteBody: 'This cannot be undone.',
  confirmUnpublishTitle: 'Unpublish first',
  confirmUnpublishBody: 'Published records are unpublished before delete. Continue?',
  confirmSlugTitle: 'Change project URL?',
  confirmSlugBody:
    'This project is published. Changing the slug breaks existing links to /projects/…. Continue?',
  categoryDeleteBlocked: 'Cannot delete while projects use this category.',
  metricsInvalid: 'Finish every store row before saving (package ID, figure, and month in Snapshot).',
  metrics: {
    hint: 'Move a store to the top to choose which figure Stage 2 shows.',
    modeLabel: 'Figure type',
    modeLive: 'Live',
    modeAsOf: 'Snapshot',
    modeHintLive: 'Can refresh later.',
    modeHintAsOf: 'Frozen to a month.',
    addGooglePlay: 'Add Google Play',
    addAppStore: 'Add App Store',
    store: 'Store',
    storeGooglePlay: 'Google Play',
    storeAppStore: 'App Store',
    packageId: 'Package ID',
    packagePlaceholder: 'com.studio.game',
    packageRequired: 'Package ID is required.',
    value: 'Figure',
    valuePlaceholder: '200000',
    figureRequired: 'Enter a download figure.',
    asOf: 'Month',
    asOfRequired: 'Pick the snapshot month.',
    leadBadge: 'Shown on Stage 2',
    previewLabel: 'Stage 2',
    previewEmpty: 'No figure yet — add a store below.',
    previewIncomplete: 'Finish the top store to preview Stage 2.',
    reset: 'Start over',
    resetHint: 'This project’s downloads data could not be read.',
  },
  pageSaveError: 'Could not save page sections or blocks.',
  editorTabs: {
    label: 'Editor',
    basics: 'Basics',
    card: 'Card',
    page: 'Page',
  },
  crumbProjects: '← Projects',
  editorMissing: 'This project is not in the list.',
  editorMeta: {
    featuredFirst: 'featured first on Stage 2',
    featuredOrder: (n: number) => `featured ${n} on Stage 2`,
  },
  preview: {
    modeLabel: 'Preview',
    page: 'Page',
    showcase: 'Showcase',
    grid: 'Grid',
    deck: 'Deck',
    draftEn: 'Draft · EN',
    placeholderTitle: 'Preview arrives in the next task',
  },
  publishChecks: {
    publishBlockedSave: 'Fix publishing checks before saving a published project.',
    publishBlockedOn: 'Complete these checks before turning Published on.',
    goToTab: (tab: PublishCheckTab) =>
      `Focus the ${tab} tab` as const,
    mediaAltEn: 'English text alternative required for this media item.',
    mediaPoster: 'Poster required for this video or animation.',
    highlightsCount: 'At most four highlights are allowed.',
    sectionEmpty: 'This section has no blocks.',
    title: 'Before publishing',
    allPassed: 'Every check passes.',
  },
  sections: projectsSectionsText,
  addHighlight: 'Add highlight',
  addTech: 'Add technology',
  columns: {
    sort: '#',
    cover: 'Cover',
    project: 'Project',
    status: 'Status',
    comingSoon: 'Coming soon',
    title: 'Title',
    category: 'Category',
    year: 'Year',
    published: 'Published',
    featured: 'Featured',
    slug: 'Slug',
    label: 'Label',
    projectCount: 'Projects',
  },
  fields: {
    slug: 'Slug',
    title: 'Title',
    headline: 'Headline',
    role: 'Role',
    summary: 'Summary',
    outcome: 'Outcome',
    teamNote: 'Team note',
    category: 'Category',
    engine: 'Engine',
    startedOn: 'Started',
    endedOn: 'Ended',
    teamSize: 'Team size',
    tech: 'Technologies',
    linksStore: 'Store URL (Google Play)',
    linksAppStore: 'App Store URL',
    linksSite: 'Site URL',
    linksSource: 'Source URL',
    linksVideo: 'Video URL',
    linksVideoHint: 'Paste a hosted link or choose a video from the library.',
    linksPlay: 'Play URL (web build)',
    featured: 'Featured',
    published: 'Published',
    highlights: 'Highlights',
    coverMedia: 'Cover media',
    heroMedia: 'Hero media',
    heroCardTitle: 'Hero',
    heroCardNote: '16:9, under the title',
    metrics: 'Downloads',
    label: 'Label',
    sort: 'Sort order',
  },
} as const;

export function publishCheckLabel(failure: PublishCheckFailure): string {
  switch (failure.code) {
    case 'media_poster':
      return projectsText.publishChecks.mediaPoster;
    case 'highlights_count':
      return projectsText.publishChecks.highlightsCount;
    case 'section_empty':
      return projectsText.publishChecks.sectionEmpty;
    case 'media_alt_en':
    default:
      return projectsText.publishChecks.mediaAltEn;
  }
}