import { Link } from 'react-router';

import '../../admin-overview.css';

import { supabaseClient } from '../../supabase-client';
import { VisitorsActivityView } from './visitors-activity-view';
import { VisitorsMetricsView } from './visitors-metrics-view';
import { VisitorsTrendsView } from './visitors-trends-view';
import { useVisitorsData } from './use-visitors-data';
import { visitorsText } from './visitors-text';

export function VisitorsView() {
  const client = supabaseClient;
  const { data, error, loading, period, setPeriod } = useVisitorsData(client);

  if (!client) {
    return (
      <p className="muted" role="alert">
        {visitorsText.loadError}
      </p>
    );
  }

  if (loading) {
    return <p className="muted">{visitorsText.loading}</p>;
  }

  if (error || !data) {
    return (
      <p className="muted" role="alert">
        {visitorsText.loadError}
      </p>
    );
  }

  return (
    <>
      <header className="adm-subhead">
        <h2>{visitorsText.heading}</h2>
        <Link className="card__link" to="/admin/insights">
          {visitorsText.openInsights}
        </Link>
      </header>
      <VisitorsMetricsView cards={data.metrics} ariaLabel={visitorsText.metricsAria} />
      <div className="overview-row">
        <VisitorsTrendsView
          visits={data.visits}
          signups={data.signups}
          topProjects={data.topProjects}
          period={period}
          onPeriod={setPeriod}
        />
        <VisitorsActivityView rows={data.activity} />
      </div>
    </>
  );
}