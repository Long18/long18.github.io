export type Locale = 'en' | 'vi';

const en = {
  'hud.dock.comingSoon': 'Coming soon',
  'plain.experience': 'Experience',
  'plain.skipToMain': 'Skip to main content',
  'hud.dock.cta': 'Get in touch',
  'hud.dock.mark.aria': 'Back to the start',
  'hud.dock.menu.about': 'About',
  'hud.dock.menu.aria': 'Menu',
  'hud.dock.menu.earlierVersions': 'Earlier versions',
  'hud.dock.menu.projects': 'Projects',
  'hud.dock.menu.resume': 'Résumé',
  'hud.gate.ariaContinue': 'Hold to continue to the next stage',
  'hud.gate.holdContinue': 'hold to go on',
  'hud.hint.scroll': 'Scroll',
  'hud.keys.hold': 'space hold',
  'hud.keys.holdMenu': 'space hold · esc menu',
  'hud.keys.scrollMenu': '↓ scroll · esc menu',
  'hud.language.ariaEn': 'Language: English. Switch to Vietnamese',
  'hud.language.ariaVi': 'Language: Vietnamese. Switch to English',
  'hud.language.current.en': 'EN',
  'hud.language.current.vi': 'VI',
  'hud.language.other.en': 'VI',
  'hud.language.other.vi': 'EN',
  'hud.loader.aria': 'Loading',
  'hud.loader.unit': 'loading',
  'hud.loader.hint': 'tap to drop a friend',
  'hud.loader.word': 'William',
  'hud.region.aria': 'Interface controls',
  'hud.ruler.aria': 'Stages',
  'hud.sound.label': 'Sound',
  'hud.stage.label': 'LV {stage}',
  'explore.list': 'List',
  'shipped.allProjects': 'See all projects',
} as const;

const vi: Record<keyof typeof en, string> = {
  'hud.dock.comingSoon': 'Sắp có',
  'plain.experience': 'Trải nghiệm',
  'plain.skipToMain': 'Nhảy tới nội dung chính',
  'hud.dock.cta': 'Liên hệ',
  'hud.dock.mark.aria': 'Về đầu trang',
  'hud.dock.menu.about': 'Giới thiệu',
  'hud.dock.menu.aria': 'Trình đơn',
  'hud.dock.menu.earlierVersions': 'Mấy bản cũ',
  'hud.dock.menu.projects': 'Dự án',
  'hud.dock.menu.resume': 'CV',
  'hud.gate.ariaContinue': 'Giữ để sang màn tiếp theo',
  'hud.gate.holdContinue': 'giữ để đi tiếp',
  'hud.hint.scroll': 'Cuộn',
  'hud.keys.hold': 'space để giữ',
  'hud.keys.holdMenu': 'space giữ · esc trình đơn',
  'hud.keys.scrollMenu': '↓ cuộn · esc trình đơn',
  'hud.language.ariaEn': 'Ngôn ngữ: Tiếng Anh. Chuyển sang Tiếng Việt',
  'hud.language.ariaVi': 'Ngôn ngữ: Tiếng Việt. Chuyển sang Tiếng Anh',
  'hud.language.current.en': 'EN',
  'hud.language.current.vi': 'VI',
  'hud.language.other.en': 'VI',
  'hud.language.other.vi': 'EN',
  'hud.loader.aria': 'Đang tải',
  'hud.loader.unit': 'đang tải',
  'hud.loader.hint': 'chạm để thả một bạn',
  'hud.loader.word': 'William',
  'hud.region.aria': 'Điều khiển giao diện',
  'hud.ruler.aria': 'Các màn',
  'hud.sound.label': 'Âm thanh',
  'hud.stage.label': 'LV {stage}',
  'explore.list': 'Danh sách',
  'shipped.allProjects': 'Xem tất cả project',
};

export type MessageKey = keyof typeof en;

export function translate(locale: Locale, key: MessageKey): string {
  return locale === 'vi' ? vi[key] : en[key];
}

export function fill(template: string, values: Record<string, string>): string {
  return template.replace(/\{(\w+)\}/g, (_, name: string) => values[name] ?? '');
}

export function stageLabel(locale: Locale, index: number): string {
  const stage = String(index + 1).padStart(2, '0');
  return fill(translate(locale, 'hud.stage.label'), { stage });
}
