import { useMemo } from 'react';
import { useSearchParams } from 'react-router';

import '../admin-insights.css';

import {
  insightsRangeDates,
  parseInsightsRange,
  parseInsightsTab,
  type InsightsRange,
  type InsightsTab,
} from './insights-helpers';
import { InsightsRangeSeg } from './insights-range-seg';
import { InsightsTabsView } from './insights-tabs-view';
import { HealthTab } from './health/health-tab';
import { JourneysTab } from './journeys/journeys-tab';
import { TrafficEnhancedTab } from './traffic/traffic-enhanced-tab';
import { FunnelView } from './journeys/funnel-view';
import { RetentionView } from './journeys/retention-view';
import { LiveLogView } from './journeys/live-log-view';
import { VisitorJourneyTab } from './journeys/visitor-journey-tab';

export function InsightsSection() {
  const [searchParams, setSearchParams] = useSearchParams();
  const tab = parseInsightsTab(searchParams.get('tab'));

  const range = parseInsightsRange(searchParams.get('range'));
  const dateRange = useMemo(() => insightsRangeDates(range), [range]);

  const setParam = (key: string, value: string | null) => {
    const params = new URLSearchParams(searchParams);
    if (value === null) params.delete(key);
    else params.set(key, value);
    setSearchParams(params, { replace: true });
  };
  const onRange = (next: InsightsRange) => setParam('range', next === '30d' ? null : next);
  // Traffic puts the range in its own toolbar, beside its filters.
  const ranged = tab === 'funnel' || tab === 'retention';

  const onTab = (next: InsightsTab) => setParam('tab', next === 'traffic' ? null : next);

  const renderTab = () => {
    switch (tab) {
      case 'traffic':
        return <TrafficEnhancedTab range={range} onRange={onRange} />;
      case 'journeys':
        return <JourneysTab />;
      case 'health':
        return <HealthTab />;
      case 'funnel':
        return <FunnelView from={dateRange.from} to={dateRange.to} />;
      case 'retention':
        return <RetentionView from={dateRange.from} to={dateRange.to} />;
      case 'live':
        return <LiveLogView autoRefresh={true} refreshIntervalMs={5000} />;
      case 'journey':
        return <VisitorJourneyTab />;
      default:
        return <TrafficEnhancedTab range={range} onRange={onRange} />;
    }
  };

  return (
    <>
      <InsightsTabsView activeTab={tab} onTab={onTab} />
      {ranged ? (
        <div className="panel-toolbar">
          <InsightsRangeSeg value={range} onChange={onRange} />
        </div>
      ) : null}
      {renderTab()}
    </>
  );
}