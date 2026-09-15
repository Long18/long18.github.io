import { useSearchParams } from 'react-router';

import { parseStoryTab } from './story-helpers';
import { SiteTextTab } from './site-text-tab';
import { StageContentTab } from './stage-content-tab';
import { StoryTabsView } from './story-tabs-view';

export function StorySection() {
  const [searchParams, setSearchParams] = useSearchParams();
  const tab = parseStoryTab(searchParams.get('tab'));

  const onTab = (next: ReturnType<typeof parseStoryTab>) => {
    const params = new URLSearchParams(searchParams);
    if (next === 'site-text') {
      params.delete('tab');
    } else {
      params.set('tab', next);
    }
    setSearchParams(params, { replace: true });
  };

  return (
    <div className="space-y-6">
      <StoryTabsView activeTab={tab} onTab={onTab} />
      {tab === 'site-text' ? <SiteTextTab /> : <StageContentTab />}
    </div>
  );
}