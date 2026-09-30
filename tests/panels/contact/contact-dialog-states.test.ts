import { describe, expect, it } from 'vitest';

import { t, type I18nKey } from '../../../src/i18n';
import { contactStatusLiveText } from '../../../src/panels/contact/contact-status-text';
import type { ContactSubmitStatus } from '../../../src/panels/contact/contact-form-types';

const statuses: ContactSubmitStatus[] = ['idle', 'sending', 'sent', 'failed'];

describe('contactStatusLiveText', () => {
  it.each(statuses)('maps %s for both locales', (status) => {
    const en = contactStatusLiveText('en', status);
    const vi = contactStatusLiveText('vi', status);
    if (status === 'idle') {
      expect(en).toBe('');
      expect(vi).toBe('');
      return;
    }
    const key = `contact.form.status.${status}` as I18nKey;
    expect(en).toBe(t('en', key));
    expect(vi).toBe(t('vi', key));
  });
});