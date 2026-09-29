import { renderToString } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';

import { ListDetailLayout } from '../../../src/admin/kit/list-detail-layout';
import { adminText } from '../../../src/admin/admin-text';

vi.mock('../../../src/admin/hooks/use-is-mobile-admin', () => ({
  useIsMobileAdmin: () => false,
}));

describe('ListDetailLayout', () => {
  it('does not render detail close until a row is chosen', () => {
    const html = renderToString(
      <ListDetailLayout list={<p>List only</p>} detail={null} onCloseDetail={() => {}} />,
    );
    expect(html).toContain('List only');
    expect(html).not.toContain(adminText.kit.closeDetail);
  });

  it('renders detail when a row is selected', () => {
    const html = renderToString(
      <ListDetailLayout
        list={<p>List</p>}
        detail={<p>Detail form</p>}
        onCloseDetail={() => {}}
      />,
    );
    expect(html).toContain('Detail form');
    expect(html).toContain(adminText.kit.closeDetail);
  });
});