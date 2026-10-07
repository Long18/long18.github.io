import { SectionRouteTabs } from '../kit/section-route-tabs';

import type { InsightsTab } from './insights-helpers';
import { insightsText } from './insights-text';

const TAB_ORDER: InsightsTab[] = ['traffic', 'journeys', 'health'];

type InsightsTabsViewProps = {
  activeTab: InsightsTab;
  onTab: (tab: InsightsTab) => void;
};

export function InsightsTabsView({ activeTab, onTab }: InsightsTabsViewProps) {
  const tabs = TAB_ORDER.map((id) => ({ id, label: insightsText.tabs[id] }));

  return (
    <SectionRouteTabs
      title={insightsText.title}
      intro={insightsText.intro}
      activeTab={activeTab}
      tabs={tabs}
      onTabChange={(id) => onTab(id as InsightsTab)}
    />
  );
}