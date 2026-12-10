import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { hasConsentChoice, resetConsentCacheForTests, writeConsentState } from '../../src/analytics/consent-gate';
import { buildSnapshot } from '../../src/content/snapshot/build-snapshot';
import { snapshotFixture } from '../../src/content/snapshot/fixture';
import { privacyPolicy } from '../../src/content/privacy/privacy-policy';
import { ConsentBanner } from '../../src/panels/consent/ConsentBanner';
import { listPages, matchPlainPage } from '../../src/plain/plain-page-list';
import { renderPage } from '../../src/plain/plain-page-render';
import { PrivacyPage } from '../../src/plain/privacy-page';
import { sitemapXmlForPages } from '../../src/plain/seo/sitemap-xml';

const snapshot = buildSnapshot(snapshotFixture, 'en');
const reload = vi.fn();

beforeEach(() => {
  localStorage.clear();
  resetConsentCacheForTests();
  reload.mockClear();
  vi.stubGlobal('location', { ...window.location, reload });
});
afterEach(() => vi.unstubAllGlobals());

describe('/privacy/', () => {
  it('is an indexed page in both languages, listed in the sitemap', () => {
    expect(matchPlainPage('/vi/privacy/', snapshot)).toMatchObject({ routeId: 'privacy', locale: 'vi' });
    const rendered = renderPage(matchPlainPage('/privacy/', snapshot)!, snapshot);
    expect(rendered.robots).toBeUndefined();
    expect(rendered.title).toBe(`Privacy · ${snapshot.profile.display_name}`);
    expect(sitemapXmlForPages(listPages(snapshot), 'https://site.test', () => '/')).toContain('https://site.test/privacy/');
  });

  it('says the same things in English and Vietnamese', () => {
    const en = privacyPolicy('en', { name: 'N', email: 'e@x.test' });
    const vi = privacyPolicy('vi', { name: 'N', email: 'e@x.test' });
    expect(vi.sections.map((s) => s.id)).toEqual(en.sections.map((s) => s.id));
    for (const [a, b] of en.sections.map((s, i) => [s, vi.sections[i]!] as const)) {
      expect(b.paragraphs.length, a.id).toBe(a.paragraphs.length);
      expect(b.items.length, a.id).toBe(a.items.length);
    }
    expect(JSON.stringify([en, vi])).not.toMatch(/\{\w+\}/);
  });

  it('names the owner and how to reach them, and the services that receive data', () => {
    const page = matchPlainPage('/privacy/', snapshot)!;
    render(<PrivacyPage page={page} snapshot={snapshot} />);
    const mail = screen.getAllByRole('link', { name: snapshot.profile.email })[0]!;
    expect(mail).toHaveAttribute('href', `mailto:${snapshot.profile.email}`);
    for (const name of ['GitHub Pages', 'Supabase', 'ipapi.co']) expect(document.body).toHaveTextContent(name);
  });

  it('lets a visitor take back their consent choice: it is forgotten and the banner asks again', () => {
    writeConsentState({ preferences: true, experience: true, marketing: false });
    render(<PrivacyPage page={matchPlainPage('/privacy/', snapshot)!} snapshot={snapshot} />);
    act(() => fireEvent.click(screen.getByRole('button', { name: 'Review my privacy choices' })));
    expect(hasConsentChoice()).toBe(false);
    expect(reload).toHaveBeenCalled();
  });

  it('is where the consent banner sends a visitor', () => {
    render(<ConsentBanner />);
    expect(screen.getByRole('link', { name: /Privacy Policy/ })).toHaveAttribute('href', '/privacy/');
  });
});
