type Locale = 'en' | 'vi';
type ClientLabelKey =
  | 'play'
  | 'pause'
  | 'previous'
  | 'next'
  | 'close'
  | 'view'
  | 'viewer'
  | 'viewerHint'
  | 'images'
  | 'image'
  | 'gif'
  | 'clip'
  | 'video'
  | 'playGame'
  | 'gamePlayer'
  | 'gameDownloading'
  | 'gameStarting'
  | 'gameFailed'
  | 'gameOpenPage'
  | 'fullscreen';

// shortcut: project-page client labels live here because src/i18n is outside this bead; move them into messages.ts.
const LABELS: Record<Locale, Record<ClientLabelKey, string>> = {
  en: {
    play: 'Play',
    pause: 'Pause',
    previous: 'Previous',
    next: 'Next',
    close: 'Close',
    view: 'View',
    viewer: 'Media viewer',
    viewerHint: 'Click the picture to zoom · Arrow keys to step · Esc to close',
    images: 'images',
    image: 'Image',
    gif: 'GIF',
    clip: 'Clip',
    video: 'Video',
    playGame: 'Play in the browser',
    gamePlayer: 'Game player',
    gameDownloading: 'Downloading the game',
    gameStarting: 'Starting',
    gameFailed: 'The game could not load.',
    gameOpenPage: 'Open the game page',
    fullscreen: 'Full screen',
  },
  vi: {
    play: 'Phát',
    pause: 'Tạm dừng',
    previous: 'Trước',
    next: 'Tiếp',
    close: 'Đóng',
    view: 'Xem',
    viewer: 'Trình xem ảnh và video',
    viewerHint: 'Bấm ảnh để phóng to · Phím mũi tên để chuyển · Esc để đóng',
    images: 'hình',
    image: 'Ảnh',
    gif: 'GIF',
    clip: 'Clip',
    video: 'Video',
    playGame: 'Chơi ngay trên web',
    gamePlayer: 'Trình chơi game',
    gameDownloading: 'Đang tải game',
    gameStarting: 'Đang khởi động',
    gameFailed: 'Không tải được game.',
    gameOpenPage: 'Mở trang game',
    fullscreen: 'Toàn màn hình',
  },
};

export function clientLabel(locale: Locale, key: ClientLabelKey): string {
  return LABELS[locale][key];
}
