import type { Locale } from './messages';

const en = {
  'pill.guest': 'Guest',
  'sheet.title': 'Your XP',
  'sheet.level': 'Level {level} · {title}',
  'sheet.next': '{xp} XP to {title}',
  'sheet.max': 'Top level reached',
  'sheet.ways': 'Ways to earn',
  'sheet.close': 'Close',
  'nudge': 'Sign in to keep your XP',
  'signin.title': 'Keep your XP',
  'signin.lead': 'Sign in and your XP follows you to any device.',
  'signin.keep': 'Keep my XP: record which stages and projects I open, under my account.',
  'signin.kept': 'Your XP is recorded with your account once you sign in.',
  'signin.gpc': 'Your browser asks sites not to track you, so your XP stays on this device.',
  'signin.email': 'Email',
  'signin.send': 'Email me a sign-in link',
  'signin.sending': 'Sending…',
  'signin.sent': 'Check {email} for the sign-in link.',
  'signin.google': 'Continue with Google',
  'signin.github': 'Continue with GitHub',
  'signin.error': 'Sign-in did not start. Try again.',
  'signin.off': 'Sign-in is not available right now.',
  'account.signedIn': 'Signed in as {email}',
  'account.signOut': 'Sign out',
  'menu.signIn': 'Sign in',
  'menu.progress': 'Your progress',
  'page.title': 'Sign in · Long',
  'page.description': 'Sign in to keep the XP you earn on this site.',
} as const;

export type VisitorMessageKey = keyof typeof en;

const vi: Record<VisitorMessageKey, string> = {
  'pill.guest': 'Khách',
  'sheet.title': 'XP của bạn',
  'sheet.level': 'Cấp {level} · {title}',
  'sheet.next': 'Còn {xp} XP tới {title}',
  'sheet.max': 'Đã đạt cấp cao nhất',
  'sheet.ways': 'Cách kiếm XP',
  'sheet.close': 'Đóng',
  'nudge': 'Đăng nhập để giữ XP',
  'signin.title': 'Giữ XP của bạn',
  'signin.lead': 'Đăng nhập để XP theo bạn sang mọi thiết bị.',
  'signin.keep': 'Giữ XP: ghi lại các màn và dự án tôi mở, gắn với tài khoản của tôi.',
  'signin.kept': 'XP của bạn được ghi lại cùng tài khoản khi bạn đăng nhập.',
  'signin.gpc': 'Trình duyệt của bạn yêu cầu các trang không theo dõi, nên XP chỉ ở trên thiết bị này.',
  'signin.email': 'Email',
  'signin.send': 'Gửi link đăng nhập qua email',
  'signin.sending': 'Đang gửi…',
  'signin.sent': 'Mở hộp thư {email} để lấy link đăng nhập.',
  'signin.google': 'Tiếp tục với Google',
  'signin.github': 'Tiếp tục với GitHub',
  'signin.error': 'Chưa đăng nhập được. Thử lại nhé.',
  'signin.off': 'Hiện chưa đăng nhập được.',
  'account.signedIn': 'Đã đăng nhập: {email}',
  'account.signOut': 'Đăng xuất',
  'menu.signIn': 'Đăng nhập',
  'menu.progress': 'Tiến độ của bạn',
  'page.title': 'Đăng nhập · Long',
  'page.description': 'Đăng nhập để giữ XP bạn kiếm được trên trang này.',
};

/** Copy for visitor sign-in and XP; a separate catalog so `messages.ts` stays under the file limit. */
export function visitorText(locale: Locale, key: VisitorMessageKey, values: Record<string, string> = {}): string {
  const template = locale === 'vi' ? vi[key] : en[key];
  return template.replace(/\{(\w+)\}/g, (_, name: string) => values[name] ?? '');
}
