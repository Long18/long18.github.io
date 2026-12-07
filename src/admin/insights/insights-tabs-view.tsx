import { SectionRouteTabs } from '../kit/section-route-tabs';

import type { InsightsTab } from './insights-helpers';
import { insightsText } from './insights-text';

const TAB_ORDER: InsightsTab[] = ['traffic', 'journeys', 'health', 'funnel', 'retention', 'live'];

type InsightsTabsViewProps = {
  activeTab: InsightsTab;
  onTab: (tab: InsightsTab) => void;
};

export function InsightsTabsView({ activeTab, onTab }: InsightsTabsViewProps) {
  // For journey detail view, show the main tabs but highlight journeys
  const displayTab = activeTab === 'journey' ? 'journeys' : activeTab;
  const tabs = TAB_ORDER.map((id) => ({ id, label: insightsText.tabs[id] }));

  return (
    <SectionRouteTabs
      title={insightsText.title}
      intro={insightsText.intro}
      activeTab={displayTab}
      tabs={tabs}
      onTabChange={(id) => onTab(id as InsightsTab)}
    />
  );
}