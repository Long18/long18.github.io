const requiredI18n = { en: 'English copy', vi: 'Bản tiếng Việt' };
const enOnlyI18n = { en: 'English only' };
const optionalEmpty = { en: '' };

export const fixtureProjectPageRows = {
  project_section: [
    {
      id: 'sec-proj-live-overview',
      project_id: 'proj-live',
      slug: 'overview',
      title: requiredI18n,
      sort: 1,
    },
  ],
  project_block: [
    {
      id: 'blk-proj-live-intro',
      section_id: 'sec-proj-live-overview',
      kind: 'text',
      heading: optionalEmpty,
      body: enOnlyI18n,
      items: [],
      width: null,
      arrangement: null,
      motion: null,
      sort: 1,
    },
  ],
  project_media: [],
};