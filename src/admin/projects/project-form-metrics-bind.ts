import { useState } from 'react';

import type { ProjectRow } from '../../content/schema';

export function useProjectMetricsBind(draft: ProjectRow | null) {
  const [bindId, setBindId] = useState('');
  const [metricsText, setMetricsText] = useState('');
  const [metricsError, setMetricsError] = useState<string | null>(null);

  if (draft && draft.id !== bindId) {
    setBindId(draft.id);
    setMetricsText(JSON.stringify(draft.metrics, null, 2));
    setMetricsError(null);
  }

  return { metricsText, setMetricsText, metricsError, setMetricsError };
}