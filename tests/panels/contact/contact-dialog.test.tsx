import { describe, expect, it } from 'vitest';
import { renderToString } from 'react-dom/server';

import { loadSnapshot } from '../../../src/content/snapshot/load-snapshot';
import { t } from '../../../src/i18n';
import { ContactDialog } from '../../../src/panels/contact/contact-dialog';

describe('ContactDialog', () => {
  it('renders profile email, links, and the contact form', () => {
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
    expect(html).toContain(t('en', 'contact.form.label.name'));
    expect(html).toContain('aria-live="polite"');
  });
});