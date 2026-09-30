import type { I18nKey, Locale } from '../../i18n';
import { t } from '../../i18n';
import type { ContactSubmitStatus } from './contact-form-types';

const STATUS_KEYS: Record<Exclude<ContactSubmitStatus, 'idle'>, I18nKey> = {
  sending: 'contact.form.status.sending',
  sent: 'contact.form.status.sent',
  failed: 'contact.form.status.failed',
};

export function contactStatusLiveText(
  locale: Locale,
  status: ContactSubmitStatus,
): string {
  if (status === 'idle') {
    return '';
  }
  return t(locale, STATUS_KEYS[status]);
}