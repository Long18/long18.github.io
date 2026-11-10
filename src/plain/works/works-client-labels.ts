type ClientKey = 'look' | 'close' | 'previous' | 'next' | 'flip' | 'front' | 'back' | 'stack' | 'floor' | 'floorHint' | 'fold';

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
    floor: 'Project cards on a floor. Drag or use the arrow keys to look around, Enter opens the focused card.',
    floorHint: 'Drag to look around · click a card to open it',
    fold: 'Folds open',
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
    floor: 'Các thẻ dự án trên sàn. Kéo hoặc dùng phím mũi tên để nhìn quanh, Enter để mở thẻ đang chọn.',
    floorHint: 'Kéo để nhìn quanh · bấm vào thẻ để mở',
    fold: 'Gập mở',
  },
};

export function worksClientLabel(locale: 'en' | 'vi', key: ClientKey): string {
  return LABELS[locale][key];
}
