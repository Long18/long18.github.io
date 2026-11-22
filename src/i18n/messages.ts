export type Locale = 'en' | 'vi';

const en = {
  'hud.dock.comingSoon': 'Coming soon',
  'plain.experience': 'Experience',
  'plain.skipToMain': 'Skip to main content',
  'hud.dock.cta': 'Join Beta',
  'hud.beta.note': 'Beta is open to everyone.',
  'hud.beta.start': 'Start now',
  'hud.dock.mark.aria': 'Back to the start',
  'hud.dock.menu.about': 'About',
  'hud.dock.menu.aria': 'Menu',
  'hud.dock.menu.earlierVersions': 'Earlier versions',
  'hud.dock.menu.projects': 'Projects',
  'hud.dock.menu.resume': 'Résumé',
  'hud.gate.ariaContinue': 'Hold to continue to the next stage',
  'hud.gate.holdContinue': 'Tap hold',
  'hud.gate.draw': 'Draw a zero',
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
  'hud.loader.word': 'William',
  'hud.region.aria': 'Interface controls',
  'hud.ruler.aria': 'Stages',
  'hud.sound.label': 'Sound',
  'hud.stage.label': '{stage} BZ',
  'explore.list': 'List',
  'explore.cards': 'Cards',
  'explore.map': 'Map',
  'cards.floor': 'Project cards on a floor. Drag or use the arrow keys to look around, Enter opens the focused card.',
  'cards.hint': 'Drag to look around · click a card to open it',
  'cards.fold': 'Folds open',
  'cards.look': 'Quick look',
  'cards.previous': 'Previous project',
  'cards.next': 'Next project',
  'cards.flip': 'Flip',
  'cards.close': 'Close',
  'cards.front': 'Front · press Flip or tap the card',
  'cards.back': 'Back · summary, role and the link',
  'cards.role': 'Role',
  'cards.open': 'Open the project',
  'shipped.allProjects': 'See all projects',
} as const;

const vi: Record<keyof typeof en, string> = {
  'hud.dock.comingSoon': 'Sắp có',
  'plain.experience': 'Trải nghiệm',
  'plain.skipToMain': 'Nhảy tới nội dung chính',
  'hud.dock.cta': 'Join Beta',
  'hud.beta.note': 'Beta is open to everyone.',
  'hud.beta.start': 'Start now',
  'hud.dock.mark.aria': 'Về đầu trang',
  'hud.dock.menu.about': 'Giới thiệu',
  'hud.dock.menu.aria': 'Trình đơn',
  'hud.dock.menu.earlierVersions': 'Mấy bản cũ',
  'hud.dock.menu.projects': 'Dự án',
  'hud.dock.menu.resume': 'CV',
  'hud.gate.ariaContinue': 'Giữ để sang màn tiếp theo',
  'hud.gate.holdContinue': 'Chạm giữ',
  'hud.gate.draw': 'Vẽ một số không',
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
  'hud.loader.word': 'William',
  'hud.region.aria': 'Điều khiển giao diện',
  'hud.ruler.aria': 'Các màn',
  'hud.sound.label': 'Âm thanh',
  'hud.stage.label': '{stage} BZ',
  'explore.list': 'Danh sách',
  'explore.cards': 'Thẻ bài',
  'explore.map': 'Bản đồ',
  'cards.floor': 'Các thẻ dự án trên sàn. Kéo hoặc dùng phím mũi tên để nhìn quanh, Enter để mở thẻ đang chọn.',
  'cards.hint': 'Kéo để nhìn quanh · bấm vào thẻ để mở',
  'cards.fold': 'Gập mở',
  'cards.look': 'Xem nhanh',
  'cards.previous': 'Dự án trước',
  'cards.next': 'Dự án tiếp theo',
  'cards.flip': 'Lật',
  'cards.close': 'Đóng',
  'cards.front': 'Mặt trước · bấm Lật hoặc chạm vào thẻ',
  'cards.back': 'Mặt sau · tóm tắt, vai trò và liên kết',
  'cards.role': 'Vai trò',
  'cards.open': 'Mở dự án',
  'shipped.allProjects': 'Xem tất cả project',
};

export type MessageKey = keyof typeof en;

export function translate(locale: Locale, key: MessageKey): string {
  return locale === 'vi' ? vi[key] : en[key];
}

export function fill(template: string, values: Record<string, string>): string {
  return template.replace(/\{(\w+)\}/g, (_, name: string) => values[name] ?? '');
}

/** The ruler counts down to zero, as Zero's does: -100 BZ at the start of the first stage, 0 BZ at the explorer. */
const BZ = ['-100', '-75', '-50', '-25', '0'] as const;

export function stageLabel(locale: Locale, index: number): string {
  const stage = BZ[index] ?? '0';
  return fill(translate(locale, 'hud.stage.label'), { stage });
}
