type ClientKey = 'look' | 'close' | 'previous' | 'next' | 'flip' | 'front' | 'back' | 'stack';

// shortcut: works-labels.ts and src/i18n are outside this bead; move these into messages.ts with the rest.
const LABELS: Record<'en' | 'vi', Record<ClientKey, string>> = {
  en: {
    look: 'Quick look',
    close: 'Close',
    previous: 'Previous project',
    next: 'Next project',
    flip: 'Flip',
    front: 'Front · press Flip or tap the card',
    back: 'Back · summary, role and the link',
    stack: 'Project cards. Arrow keys step, Enter flips.',
  },
  vi: {
    look: 'Xem nhanh',
    close: 'Đóng',
    previous: 'Dự án trước',
    next: 'Dự án tiếp theo',
    flip: 'Lật',
    front: 'Mặt trước · bấm Lật hoặc chạm vào thẻ',
    back: 'Mặt sau · tóm tắt, vai trò và liên kết',
    stack: 'Các thẻ dự án. Phím mũi tên để chuyển, Enter để lật.',
  },
};

export function worksClientLabel(locale: 'en' | 'vi', key: ClientKey): string {
  return LABELS[locale][key];
}
