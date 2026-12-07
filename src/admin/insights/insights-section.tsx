import { useMemo } from 'react';
import { useSearchParams } from 'react-router';

import '../admin-insights.css';

import { parseInsightsTab, type InsightsTab } from './insights-helpers';
import { InsightsTabsView } from './insights-tabs-view';
import { HealthTab } from './health/health-tab';
import { JourneysTab } from './journeys/journeys-tab';
import { TrafficEnhancedTab } from './traffic/traffic-enhanced-tab';
import { FunnelView } from './journeys/funnel-view';
import { RetentionView } from './journeys/retention-view';
import { LiveLogView } from './journeys/live-log-view';
import { VisitorJourneyTab } from './journeys/visitor-journey-tab';

function parseDateParam(param: string | null): Date | null {
  if (!param) return null;
  const date = new Date(param);
  return isNaN(date.getTime()) ? null : date;
}

export function InsightsSection() {
  const [searchParams, setSearchParams] = useSearchParams();
  const tab = parseInsightsTab(searchParams.get('tab'));

  // Parse date range from URL params directly, avoiding effect
  const dateRange = useMemo(() => {
    const from = parseDateParam(searchParams.get('from'));
    const to = parseDateParam(searchParams.get('to'));
    if (from && to) return { from, to };
    const now = new Date();
    const defaultFrom = new Date(now);
    defaultFrom.setDate(defaultFrom.getDate() - 29);
    return { from: defaultFrom, to: now };
  }, [searchParams]);

  const onTab = (next: InsightsTab) => {
    const params = new URLSearchParams(searchParams);
    if (next === 'traffic') params.delete('tab');
    else params.set('tab', next);
    setSearchParams(params, { replace: true });
  };

  const renderTab = () => {
    switch (tab) {
      case 'traffic':
        return <TrafficEnhancedTab />;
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
        return <TrafficEnhancedTab />;
    }
  };

  return (
    <>
      <InsightsTabsView activeTab={tab} onTab={onTab} />
      {renderTab()}
    </>
  );
}