import { renderToString } from 'react-dom/server';
import { describe, expect, it } from 'vitest';

import { adminText } from '../../../src/admin/admin-text';
import { SiteTextCreateView } from '../../../src/admin/story/site-text-create-view';
import { SiteTextDetailView } from '../../../src/admin/story/site-text-detail-view';
import { StoryTabsView } from '../../../src/admin/story/story-tabs-view';
import { storyText } from '../../../src/admin/story/story-text';

describe('story views', () => {
  it('renders section tabs with title', () => {
    const html = renderToString(<StoryTabsView activeTab="site-text" onTab={() => {}} />);
    expect(html).toContain(storyText.sectionTitle);
    expect(html).toContain(storyText.tabs.siteText);
  });

  it('shows VI missing on site text detail', () => {
    const html = renderToString(
      <SiteTextDetailView
        draft={{ key: 'contact.intro', value: { en: 'Hello' } }}
        errors={{}}
        loading={false}
        onValueChange={() => {}}
        onSave={() => {}}
        onDiscard={() => {}}
        onDelete={() => {}}
      />,
    );
    expect(html).toContain(adminText.kit.viMissing);
  });

  it('shows create dialog empty state labels', () => {
    const html = renderToString(
      <SiteTextCreateView
        open
        keyValue=""
        value={{ en: '' }}
        valueErrors={{}}
        onKeyChange={() => {}}
        onValueChange={() => {}}
        onSave={() => {}}
        onCancel={() => {}}
      />,
    );
    expect(html).toContain(storyText.siteText.createTitle);
    expect(html).toContain(adminText.kit.viMissing);
  });
});