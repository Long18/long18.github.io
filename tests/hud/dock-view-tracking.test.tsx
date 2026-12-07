import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { DockView } from '../../src/hud/dock-view';

describe('DockView tracking tags', () => {
  it('marks every menu item as a nav click', () => {
    const { container } = render(
      <DockView
        locale="en"
        email="owner@example.com"
        resumeUrl={null}
        menuOpen
        onToggleMenu={() => undefined}
        onCloseMenu={() => undefined}
        markHref="/"
      />,
    );
    const items = [...container.querySelectorAll('[data-track-id^="dock-"]')].filter((el) => el.tagName === 'LI');
    expect(items.length).toBeGreaterThan(0);
    for (const item of items) expect(item.getAttribute('data-track-event')).toBe('nav_click');
  });
});
