import { renderToString } from 'react-dom/server';
import { describe, expect, it } from 'vitest';

import { AboutSectionHeaderView } from '../../../src/admin/about/about-section-header-view';
import { aboutText } from '../../../src/admin/about/about-text';

describe('AboutSectionHeaderView', () => {
  it('renders section title and tab labels', () => {
    const html = renderToString(
      <AboutSectionHeaderView tab="profile" onTabChange={() => {}} />,
    );
    expect(html).toContain(aboutText.sectionTitle);
    expect(html).toContain(aboutText.tabs.skills);
  });
});