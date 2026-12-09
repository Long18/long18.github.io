import type { SupabaseClient } from '@supabase/supabase-js';
import { useState } from 'react';
import { RotateCcw } from 'runeicons-react';

import type { MediaIndex } from '../explorer/media-index';
import { HealthBroken } from './health-broken';
import { HealthDuplicates } from './health-duplicates';
import { HealthStorage } from './health-storage';
import { healthText as t } from './health-text';
import { HealthUnused } from './health-unused';
import { duplicateGroups, unusedAssets } from './media-health';
import { useMediaHealth } from './use-media-health';

type MediaHealthViewProps = { client: SupabaseClient; index: MediaIndex; refresh: () => void };

/** The Health place: storage against the quota, unused files, broken references and duplicates. */
export function MediaHealthView({ client, index, refresh }: MediaHealthViewProps) {
  // The report reloads with the library (after a trash or a merge) and on "Check again".
  const [tick, setTick] = useState(0);
  const [indexSeen, setIndexSeen] = useState(index);
  if (indexSeen !== index) {
    setIndexSeen(index);
    setTick((n) => n + 1);
  }
  const { report, failed, loading } = useMediaHealth(client, tick);

  return (
    <div className="mlib-main mlib-health" aria-busy={loading}>
      <div className="mlib-health__head">
        <h2>{t.title}</h2>
        <button type="button" className="btn btn--sm" onClick={() => setTick((n) => n + 1)}>
          <RotateCcw size={14} aria-hidden /> {t.reload}
        </button>
      </div>
      {failed ? (
        <p className="note note--bad" role="alert">
          {t.loadError}
        </p>
      ) : null}
      {report ? <HealthStorage index={index} bucket={report.bucket} /> : loading ? <p className="muted">{t.loading}</p> : null}
      <HealthUnused client={client} index={index} assets={unusedAssets(index)} refresh={refresh} />
      {report ? <HealthBroken lines={report.broken} /> : null}
      <HealthDuplicates client={client} index={index} groups={duplicateGroups(index)} refresh={refresh} />
    </div>
  );
}
