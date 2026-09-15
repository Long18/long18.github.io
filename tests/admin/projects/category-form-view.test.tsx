import { renderToString } from 'react-dom/server';
import { describe, expect, it } from 'vitest';

import { CategoryFormView } from '../../../src/admin/projects/category-form-view';
import { adminText } from '../../../src/admin/admin-text';

describe('CategoryFormView', () => {
  it('shows VI missing marker when label has no Vietnamese', () => {
    const html = renderToString(
      <CategoryFormView
        draft={{
          id: 'c1',
          slug: 'games',
          label: { en: 'Games' },
          sort: 1,
          published: false,
        }}
        errors={{}}
        saving={false}
        onField={() => {}}
        onSave={() => {}}
        onDiscard={() => {}}
        onDelete={() => {}}
      />,
    );
    expect(html).toContain(adminText.kit.viMissing);
  });
});