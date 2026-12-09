import type { Locale } from './messages';

const en = {
  'share.opening': 'Opening the link…',
  'share.pageTitle': '{name} · Shared by Long',
  'share.lockedTitle': 'Shared file',
  'share.passwordLead': 'This link has a password.',
  'share.password': 'Password',
  'share.open': 'Open',
  'share.wrong': 'That password is not right.',
  'share.rateLimited': 'Too many tries. Wait 15 minutes, then try again.',
  'share.notFound': 'This link does not exist or was turned off.',
  'share.expired': 'This link has expired.',
  'share.error': 'The link could not be opened. Try again later.',
  'share.download': 'Download',
  'share.downloadName': 'Download {name}',
  'share.files': '{count} files',
  'share.empty': 'This folder is empty.',
  'share.until': 'Link open until {date}',
  'share.noPreview': 'No preview for this file.',
  'share.home': 'Go to the site',
};

export type ShareMessageKey = keyof typeof en;

const vi: Record<ShareMessageKey, string> = {
  'share.opening': 'Đang mở liên kết…',
  'share.pageTitle': '{name} · Long chia sẻ',
  'share.lockedTitle': 'Tệp được chia sẻ',
  'share.passwordLead': 'Liên kết này có mật khẩu.',
  'share.password': 'Mật khẩu',
  'share.open': 'Mở',
  'share.wrong': 'Mật khẩu chưa đúng.',
  'share.rateLimited': 'Thử quá nhiều lần. Đợi 15 phút rồi thử lại nhé.',
  'share.notFound': 'Liên kết này không tồn tại hoặc đã bị tắt.',
  'share.expired': 'Liên kết này đã hết hạn.',
  'share.error': 'Chưa mở được liên kết. Thử lại sau nhé.',
  'share.download': 'Tải xuống',
  'share.downloadName': 'Tải {name} xuống',
  'share.files': '{count} tệp',
  'share.empty': 'Thư mục này trống.',
  'share.until': 'Liên kết mở đến {date}',
  'share.noPreview': 'Không xem trước được tệp này.',
  'share.home': 'Về trang chính',
};

/** Copy for the public share page /s/<token>; a separate catalog so `messages.ts` stays under the file limit. */
export function shareText(locale: Locale, key: ShareMessageKey, values: Record<string, string> = {}): string {
  const template = locale === 'vi' ? vi[key] : en[key];
  return template.replace(/\{(\w+)\}/g, (_, name: string) => values[name] ?? '');
}
