import { renderToString } from 'react-dom/server';
import { describe, expect, it } from 'vitest';

import { buildSnapshot } from '../../src/content/snapshot/build-snapshot';
import { snapshotFixture } from '../../src/content/snapshot/fixture';
import { t } from '../../src/i18n';
import { ContactPage } from '../../src/plain/contact-page';
import { PLAIN_CONTACT_FORM_ID } from '../../src/plain/contact/enhance-contact-form';

describe('ContactPage', () => {
  it.each(['en', 'vi'] as const)('renders static form and mailto for %s', (locale) => {
    const snapshot = buildSnapshot(snapshotFixture, locale);
    const html = renderToString(<ContactPage locale={locale} snapshot={snapshot} />);
    expect(html).toContain(`id="${PLAIN_CONTACT_FORM_ID}"`);
    expect(html).toContain('data-contact-form=""');
    expect(html).toContain(`mailto:${snapshot.profile.email}`);
    expect(html).toContain(t(locale, 'contact.form.send'));
    expect(html).toContain(t(locale, 'contact.form.label.name'));
    expect(html).toContain('<noscript>');
  });
});