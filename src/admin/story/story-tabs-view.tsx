import { SectionRouteTabs } from '../kit/section-route-tabs';

import type { StoryTab } from './story-helpers';
import { storyText } from './story-text';

const TAB_LABELS: Record<StoryTab, string> = {
  'site-text': storyText.tabs.siteText,
  'stage-content': storyText.tabs.stageContent,
  map: storyText.tabs.map,
};

type StoryTabsViewProps = {
  activeTab: StoryTab;
  onTab: (tab: StoryTab) => void;
};

export function StoryTabsView({ activeTab, onTab }: StoryTabsViewProps) {
  const tabs = (Object.keys(TAB_LABELS) as StoryTab[]).map((id) => ({
    id,
    label: TAB_LABELS[id],
  }));

  return (
    <SectionRouteTabs
      title={storyText.sectionTitle}
      intro={storyText.sectionIntro}
      activeTab={activeTab}
      tabs={tabs}
      onTabChange={(id) => onTab(id as StoryTab)}
    />
  );
}
