import { renderToString } from 'react-dom/server';
import { describe, expect, it } from 'vitest';

import { SkillsListView } from '../../../src/admin/about/skills-list-view';
import { aboutText } from '../../../src/admin/about/about-text';

describe('SkillsListView', () => {
  it('renders group filter chips', () => {
    const html = renderToString(
      <SkillsListView
        rows={[]}
        groupFilter="all"
        onGroupFilter={() => {}}
        onSelect={() => {}}
        onNew={() => {}}
      />,
    );
    expect(html).toContain(aboutText.groupAll);
    expect(html).toContain('engine');
  });
});