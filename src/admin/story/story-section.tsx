import { useSearchParams } from 'react-router';

import { parseStoryTab } from './story-helpers';
import { ExploreMapTab } from '../explore-map/explore-map-tab';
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
    <>
      <StoryTabsView activeTab={tab} onTab={onTab} />
      {tab === 'site-text' ? <SiteTextTab /> : tab === 'stage-content' ? <StageContentTab /> : <ExploreMapTab />}
    </>
  );
}