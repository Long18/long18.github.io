import { renderToString } from 'react-dom/server';
import { describe, expect, it } from 'vitest';

import { t } from '../../../src/i18n';
import { ConsentBanner } from '../../../src/panels/consent/consent-banner';
import { ConsentCustomize } from '../../../src/panels/consent/consent-customize';
import { ConsentHost } from '../../../src/panels/consent/consent-host';
import { shouldCloseCustomizeOnEscape } from '../../../src/panels/consent/consent-keyboard-helpers';

describe('consent banner', () => {
  const locales = ['en', 'vi'] as const;

  it.each(locales)('renders summary in %s', (locale) => {
    const html = renderToString(
      <ConsentBanner
        locale={locale}
        tone="dark"
        hostRef={{ current: null }}
        onAcceptAll={() => {}}
        onDecline={() => {}}
        onCustomize={() => {}}
      />,
    );
    expect(html).toContain(t(locale, 'consent.banner.summary'));
    expect(html).toContain(t(locale, 'consent.banner.acceptAll'));
    expect(html).toContain('data-tone="dark"');
  });

  it.each(locales)('renders light tone on experience', (locale) => {
    const html = renderToString(
      <ConsentBanner
        locale={locale}
        tone="light"
        hostRef={{ current: null }}
        onAcceptAll={() => {}}
        onDecline={() => {}}
        onCustomize={() => {}}
      />,
    );
    expect(html).toContain('data-tone="light"');
  });
});

describe('consent customize', () => {
  it('renders dialog when open', () => {
    const html = renderToString(
      <ConsentCustomize
        locale="en"
        tone="dark"
        open
        onClose={() => {}}
        onConfirm={() => {}}
        onDecline={() => {}}
      />,
    );
    expect(html).toContain('role="dialog"');
    expect(html).toContain(t('en', 'consent.customize.signInNote'));
  });

  it('closes on Escape only when open', () => {
    expect(shouldCloseCustomizeOnEscape('Escape', true)).toBe(true);
    expect(shouldCloseCustomizeOnEscape('Escape', false)).toBe(false);
    expect(shouldCloseCustomizeOnEscape('Tab', true)).toBe(false);
  });
});

describe('consent host', () => {
  it('renders first-visit banner markup', () => {
    const html = renderToString(<ConsentHost locale="vi" tone="light" />);
    expect(html).toContain(t('vi', 'consent.banner.summary'));
  });
});