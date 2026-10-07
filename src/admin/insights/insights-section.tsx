import { useSearchParams } from 'react-router';

import '../admin-insights.css';

import { parseInsightsTab, type InsightsTab } from './insights-helpers';
import { InsightsTabsView } from './insights-tabs-view';
import { HealthTab } from './health/health-tab';
import { JourneysTab } from './journeys/journeys-tab';
import { TrafficTab } from './traffic/traffic-tab';

export function InsightsSection() {
  const [searchParams, setSearchParams] = useSearchParams();
  const tab = parseInsightsTab(searchParams.get('tab'));

  const onTab = (next: InsightsTab) => {
    const params = new URLSearchParams(searchParams);
    if (next === 'traffic') params.delete('tab');
    else params.set('tab', next);
    setSearchParams(params, { replace: true });
  };

  return (
    <>
      <InsightsTabsView activeTab={tab} onTab={onTab} />
      {tab === 'traffic' ? <TrafficTab /> : null}
      {tab === 'journeys' ? <JourneysTab /> : null}
      {tab === 'health' ? <HealthTab /> : null}
    </>
  );
}