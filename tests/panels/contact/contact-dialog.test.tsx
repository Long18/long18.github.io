import { describe, expect, it } from 'vitest';
import { renderToString } from 'react-dom/server';

import { loadSnapshot } from '../../../src/content/snapshot/load-snapshot';
import { ContactDialog } from '../../../src/panels/contact/contact-dialog';

describe('ContactDialog', () => {
  it('renders profile email and links from the snapshot fixture', () => {
    const snapshot = loadSnapshot('en');
    const html = renderToString(
      <ContactDialog
        locale="en"
        snapshot={snapshot}
        open
        onClose={() => {}}
        returnFocusRef={{ current: null }}
      />,
    );
    expect(html).toContain('role="dialog"');
    expect(html).toContain(`mailto:${snapshot.profile.email}`);
    expect(html).toContain(snapshot.profile.links[0].url);
  });
});