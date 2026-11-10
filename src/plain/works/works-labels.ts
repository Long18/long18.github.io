import type { WorksLayout } from './works-query';

type LabelKey =
  | WorksLayout
  | 'category'
  | 'layoutGroup'
  | 'projects'
  | 'view'
  | 'role'
  | 'team'
  | 'timeline'
  | 'engine'
  | 'technology'
  | 'result'
  | 'now'
  | 'to'
  | 'sections'
  | 'story'
  | 'next'
  | 'works'
  | 'worksTitle'
  | 'plainLevel'
  | 'plainNote'
  | 'top'
  | 'figure'
  | 'googlePlay'
  | 'appStore'
  | 'store'
  | 'site'
  | 'source'
  | 'video';

// shortcut: plain Works labels live here because src/i18n is outside this bead; move them into messages.ts.
const LABELS: Record<'en' | 'vi', Record<LabelKey, string>> = {
  en: {
    showcase: 'Showcase',
    grid: 'Grid',
    deck: 'Deck',
    cards: 'Cards',
    category: 'Category',
    layoutGroup: 'Layout',
    projects: 'projects',
    view: 'View',
    role: 'Role',
    team: 'Team',
    timeline: 'Timeline',
    engine: 'Engine',
    technology: 'Technology',
    result: 'Result',
    now: 'now',
    to: 'to',
    sections: 'Sections',
    story: 'The story',
    next: 'Next project',
    works: 'Works',
    worksTitle: 'Works.',
    plainLevel: 'LV 05',
    plainNote: 'Explore, the plain version',
    top: 'Top',
    figure: 'FIG.',
    googlePlay: 'Google Play',
    appStore: 'App Store',
    store: 'Store',
    site: 'Website',
    source: 'Source',
    video: 'Video',
  },
  vi: {
    showcase: 'Trưng bày',
    grid: 'Lưới',
    deck: 'Xấp thẻ',
    cards: 'Thẻ bài',
    category: 'Thể loại',
    layoutGroup: 'Bố cục',
    projects: 'dự án',
    view: 'Xem',
    role: 'Vai trò',
    team: 'Nhóm',
    timeline: 'Thời gian',
    engine: 'Engine',
    technology: 'Công nghệ',
    result: 'Kết quả',
    now: 'nay',
    to: 'đến',
    sections: 'Các phần',
    story: 'Câu chuyện',
    next: 'Dự án tiếp theo',
    works: 'Dự án',
    worksTitle: 'Dự án.',
    plainLevel: 'LV 05',
    plainNote: 'Explore, bản chữ',
    top: 'Lên đầu',
    figure: 'HÌNH',
    googlePlay: 'Google Play',
    appStore: 'App Store',
    store: 'Cửa hàng',
    site: 'Trang web',
    source: 'Mã nguồn',
    video: 'Video',
  },
};

export function worksLabel(locale: 'en' | 'vi', key: LabelKey): string {
  return LABELS[locale][key];
}
