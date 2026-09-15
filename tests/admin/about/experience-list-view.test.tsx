import { renderToString } from 'react-dom/server';
import { describe, expect, it } from 'vitest';

import { ExperienceListView } from '../../../src/admin/about/experience-list-view';
import { aboutText } from '../../../src/admin/about/about-text';
import { adminText } from '../../../src/admin/admin-text';

describe('ExperienceListView', () => {
  it('renders empty state', () => {
    const html = renderToString(
      <ExperienceListView
        rows={[]}
        selectedId={null}
        onSelect={() => {}}
        onNew={() => {}}
        onMove={() => {}}
      />,
    );
    expect(html).toContain(adminText.kit.nothingMatches);
    expect(html).toContain(aboutText.newRecord);
  });
});