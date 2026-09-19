import type { ContentSnapshot } from '../content/snapshot/build-snapshot';
import type { Locale } from '../i18n';
import { t } from '../i18n';

export const aboutLinkClass =
  'underline decoration-[var(--hud-line)] underline-offset-4 hover:decoration-[var(--color-accent)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-focus)]';

export const aboutMutedClass = 'text-[var(--hud-fg-muted)]';

export function plainTextOrComingSoon(locale: Locale, text: string): string {
  return text.trim() ? text : t(locale, 'plain.comingSoon');
}

export function resumeHref(snapshot: ContentSnapshot): string | null {
  const { resume_url, resume_path } = snapshot.profile;
  return resume_url ?? resume_path;
}