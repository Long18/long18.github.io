import { describe, expect, it } from 'vitest';
import { renderToString } from 'react-dom/server';

import { VisitorLevelPillContent } from '../../../src/hud/visitor/hud-level-pill';
import { t } from '../../../src/i18n';

describe('VisitorLevelPillContent', () => {
  it('renders nothing on the HUD when signed out', () => {
    expect(
      renderToString(
        <VisitorLevelPillContent locale="en" state={null} variant="hud" />,
      ),
    ).toBe('');
  });

  it('shows Sign in on plain pages for both locales', () => {
    let html = renderToString(
      <VisitorLevelPillContent locale="en" state={null} variant="plain" />,
    );
    expect(html).toContain(t('en', 'xp.signIn'));
    expect(html).toContain('/sign-in/');

    html = renderToString(
      <VisitorLevelPillContent locale="vi" state={null} variant="plain" />,
    );
    expect(html).toContain(t('vi', 'xp.signIn'));
    expect(html).toContain('/vi/sign-in/');
  });

  it('links signed-in visitors to /me with level, ring progress, and XP', () => {
    const html = renderToString(
      <VisitorLevelPillContent
        locale="en"
        state={{ level: 2, xp: 150, next: 250 }}
        variant="hud"
      />,
    );
    expect(html).toContain('href="/me/"');
    expect(html).toContain('>2<');
    expect(html).toContain('150 XP');
    expect(html).toContain('conic-gradient');
  });
});