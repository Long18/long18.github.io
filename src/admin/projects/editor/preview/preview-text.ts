export type PreviewLocale = 'en' | 'vi';

export const previewText = {
  modeLabel: 'Preview',
  page: 'Page',
  showcase: 'Showcase',
  grid: 'Grid',
  deck: 'Deck',
  draftLabel: (locale: PreviewLocale) => `Draft · ${locale === 'vi' ? 'VI' : 'EN'}`,
  localeToggle: 'Preview language',
  frameTitle: 'Preview of the project page',
  loading: 'Loading preview…',
};