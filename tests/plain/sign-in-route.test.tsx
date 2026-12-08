import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { DockView } from '../../src/hud/dock-view';
import { buildSnapshot } from '../../src/content/snapshot/build-snapshot';
import { snapshotFixture } from '../../src/content/snapshot/fixture';
import { listPages, matchPlainPage } from '../../src/plain/plain-page-list';
import { renderPage } from '../../src/plain/plain-page-render';
import { sitemapXmlForPages } from '../../src/plain/seo/sitemap-xml';

const snapshot = buildSnapshot(snapshotFixture, 'en');

describe('/sign-in/', () => {
  it('is a page in both languages, kept out of search and the sitemap', () => {
    const page = matchPlainPage('/vi/sign-in/', snapshot);
    expect(page).toMatchObject({ routeId: 'sign-in', locale: 'vi' });
    const rendered = renderPage(page!, buildSnapshot(snapshotFixture, 'vi'));
    expect(rendered.robots).toBe('noindex');
    expect(rendered.title).toBe('Đăng nhập · Long');
    expect(rendered.html).toContain('Gửi link đăng nhập qua email');
    expect(sitemapXmlForPages(listPages(snapshot), 'https://site.test', () => '/')).not.toContain('sign-in');
  });

  it('is the last dock menu item, named for a guest or a signed-in visitor', () => {
    const props = { locale: 'en' as const, email: 'o@example.test', resumeUrl: null, menuOpen: true, onToggleMenu: () => {}, onCloseMenu: () => {}, markHref: '/' };
    const guest = render(<DockView {...props} />);
    const last = guest.container.querySelector('#dock-menu li:last-child a');
    expect(last).toHaveAttribute('href', '/sign-in/');
    expect(last).toHaveTextContent('Sign in');
    guest.unmount();
    const member = render(<DockView {...props} signedIn />);
    const progress = member.container.querySelector('#dock-menu li:last-child a');
    expect(progress).toHaveTextContent('Your progress');
    expect(progress).toHaveAttribute('href', '/me/');
  });
});
