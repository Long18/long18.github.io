import { renderToString } from 'react-dom/server';
import { describe, expect, it } from 'vitest';

import { EducationListView } from '../../../src/admin/about/education-list-view';
import { aboutText } from '../../../src/admin/about/about-text';
import { adminText } from '../../../src/admin/admin-text';

describe('EducationListView', () => {
  it('renders school column and empty table message', () => {
    const html = renderToString(
      <EducationListView rows={[]} onSelect={() => {}} onNew={() => {}} />,
    );
    expect(html).toContain(aboutText.school);
    expect(html).toContain(adminText.kit.nothingMatches);
  });
});