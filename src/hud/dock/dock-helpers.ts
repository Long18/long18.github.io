import type { I18nKey, Locale } from '../../i18n';

export const DOCK_MENU_ID = 'hud-dock-menu';

export function languageAriaKey(locale: Locale): I18nKey {
  return locale === 'en' ? 'hud.language.ariaEn' : 'hud.language.ariaVi';
}

export function nextLocale(locale: Locale): Locale {
  return locale === 'en' ? 'vi' : 'en';
}

export function menuButtonAriaExpanded(open: boolean): 'true' | 'false' {
  return open ? 'true' : 'false';
}