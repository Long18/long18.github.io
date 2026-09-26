import { describe, expect, it } from 'vitest';
import { renderToString } from 'react-dom/server';

import { loadSnapshot } from '../../../src/content/snapshot/load-snapshot';
import { dockMenuLinks } from '../../../src/hud/dock/dock-menu-helpers';
import { HudMenu } from '../../../src/hud/dock/hud-menu';
import { t } from '../../../src/i18n';

describe('HudMenu', () => {
  it('omits language pill on wide layout', () => {
    const snapshot = loadSnapshot('en');
    const html = renderToString(
      <HudMenu
        locale="en"
        listId="dock-test"
        open
        links={dockMenuLinks('en', snapshot)}
        narrow={false}
        onLocaleChange={() => {}}
      />,
    );
    expect(html).not.toContain(t('en', 'hud.language.pill.en'));
  });

  it('shows language control inside the menu on narrow', () => {
    const snapshot = loadSnapshot('vi');
    const html = renderToString(
      <HudMenu
        locale="vi"
        listId="dock-test"
        open
        links={dockMenuLinks('vi', snapshot)}
        narrow
        onLocaleChange={() => {}}
      />,
    );
    expect(html).toContain(t('vi', 'hud.language.pill.vi'));
  });
});