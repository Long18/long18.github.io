import { useEffect, useState } from 'react';

import { supabaseClient } from '../../supabase-client';

import { HealthHourChart } from './health-hour-chart';
import { parseHealthPayload, type HealthPayload } from './health-logic';
import { HealthSilentView } from './health-silent-view';
import { HealthSummaryView } from './health-summary-view';
import { HealthTopEvents } from './health-top-events';
import { healthText as t } from './health-text';

export function HealthTab() {
  const client = supabaseClient;
  const [data, setData] = useState<HealthPayload | null>(null);
  const [error, setError] = useState(!client);

  useEffect(() => {
    if (!client) return;
    let cancelled = false;
    void client.rpc('owner_insights_health').then(({ data: raw, error: rpcError }) => {
      if (cancelled) return;
      if (rpcError) {
        setError(true);
        return;
      }
      const parsed = parseHealthPayload(raw);
      if (!parsed) {
        setError(true);
        return;
      }
      setError(false);
      setData(parsed);
    });
    return () => {
      cancelled = true;
    };
  }, [client]);

  const loading = !data && !error;

  if (loading) {
    return (
      <section role="tabpanel">
        <p className="muted">{t.loading}</p>
      </section>
    );
  }

  return (
    <section role="tabpanel">
      {error ? (
        <p className="muted" role="alert">
          {t.error}
        </p>
      ) : null}
      {data ? (
        <>
          <HealthSummaryView data={data} />
          <div className="tables-2">
            <HealthHourChart hours={data.hours} />
            <HealthTopEvents rows={data.topEvents} />
          </div>
          <HealthSilentView names={data.silent} />
        </>
      ) : null}
    </section>
  );
}