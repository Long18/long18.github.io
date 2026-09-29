import { renderToString } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';

import { SectionRouteTabs } from '../../../src/admin/kit/section-route-tabs';

vi.mock('../../../src/admin/hooks/use-is-mobile-admin', () => ({
  useIsMobileAdmin: () => false,
}));

describe('SectionRouteTabs', () => {
  it('marks the active tab for desktop tabs', () => {
    const html = renderToString(
      <SectionRouteTabs
        title="Projects"
        activeTab="categories"
        tabs={[
          { id: 'projects', label: 'Projects' },
          { id: 'categories', label: 'Categories' },
        ]}
        onTabChange={() => {}}
      />,
    );
    expect(html).toContain('data-state="active"');
    expect(html).toContain('Categories');
  });
});