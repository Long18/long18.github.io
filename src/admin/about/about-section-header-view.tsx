import { SectionRouteTabs } from '../kit/section-route-tabs';

import type { AboutTab } from './about-tab';
import { ABOUT_TABS } from './about-tab';
import { aboutText } from './about-text';

type AboutSectionHeaderViewProps = {
  tab: AboutTab;
  onTabChange: (tab: AboutTab) => void;
};

export function AboutSectionHeaderView({
  tab,
  onTabChange,
}: AboutSectionHeaderViewProps) {
  const tabs = ABOUT_TABS.map((id) => ({ id, label: aboutText.tabs[id] }));

  return (
    <SectionRouteTabs
      title={aboutText.sectionTitle}
      intro={aboutText.sectionIntro}
      activeTab={tab}
      tabs={tabs}
      onTabChange={(id) => onTabChange(id as AboutTab)}
    />
  );
}