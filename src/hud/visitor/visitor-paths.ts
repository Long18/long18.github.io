import type { Locale } from '../../i18n';
import { localePath } from '../../plain/routes';

export function visitorProfilePath(locale: Locale): string {
  return localePath(locale, '/me');
}

export function visitorSignInPath(locale: Locale): string {
  return localePath(locale, '/sign-in');
}