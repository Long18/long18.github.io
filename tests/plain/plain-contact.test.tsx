import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';

import { profileRowSchema } from '../../src/content/schema';
import { buildSnapshot } from '../../src/content/snapshot/build-snapshot';
import { snapshotFixture } from '../../src/content/snapshot/fixture';
import { formatBirthday, telHref } from '../../src/plain/contact-format';
import { PlainContact } from '../../src/plain/plain-contact';

const row = snapshotFixture.profile[0] as Record<string, unknown>;

describe('profile contact fields', () => {
  it('parses phone and birthday, and a row written before the migration', () => {
    const parsed = profileRowSchema.parse(row);
    expect(parsed.phone).toBe('+84 900 000 000');
    expect(parsed.birthday).toBe('1990-01-01');
    const old = { ...row };
    delete old.phone;
    delete old.birthday;
    expect(profileRowSchema.parse(old).phone).toBeUndefined();
    expect(() => profileRowSchema.parse({ ...row, birthday: '18/06/2000' })).toThrow();
  });

  it('builds a tel: link without spaces', () => {
    expect(telHref('+84 900 000 000')).toBe('tel:+84900000000');
  });

  it('formats the birthday per locale without shifting the day', () => {
    expect(formatBirthday('1990-01-01', 'en')).toBe('January 1, 1990');
    // The comma after the month is ICU/CLDR data: Node 26 (local) prints no comma, CI's lts Node prints one.
    expect(formatBirthday('1990-01-01', 'vi')).toMatch(/^1 tháng 1,? 1990$/);
  });

  it('shows the phone as a tel: link and the birthday on the About page', () => {
    for (const locale of ['en', 'vi'] as const) {
      const html = renderToStaticMarkup(<PlainContact profile={buildSnapshot(snapshotFixture, locale).profile} locale={locale} />);
      expect(html).toContain('href="tel:+84900000000"');
      expect(html).toContain('+84 900 000 000');
      expect(html).toContain(`<time dateTime="1990-01-01">${formatBirthday('1990-01-01', locale)}</time>`);
    }
    expect(renderToStaticMarkup(<PlainContact profile={buildSnapshot(snapshotFixture, 'vi').profile} locale="vi" />)).toContain('Điện thoại');
  });

  it('renders nothing when both fields are empty', () => {
    const profile = { ...buildSnapshot(snapshotFixture, 'en').profile, phone: null, birthday: null };
    expect(renderToStaticMarkup(<PlainContact profile={profile} locale="en" />)).toBe('');
  });
});
