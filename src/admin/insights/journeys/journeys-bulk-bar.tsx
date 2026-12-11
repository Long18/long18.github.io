import { useState } from 'react';

import { ConfirmDialog } from '../../kit/confirm-dialog';
import { showToast } from '../../kit/toast-store';
import { supabaseClient } from '../../supabase-client';
import { visitorIdsOf } from './journeys-bulk-logic';
import { journeysText } from './journeys-text';
import type { VisitorSessions } from './visitor-group-logic';

const t = journeysText.bulk;

type JourneysBulkBarProps = {
  /** The visitor rows shown, for "Select all shown" and the browsers behind a choice. */
  groups: VisitorSessions[];
  chosen: Set<string>;
  onChoose: (next: Set<string>) => void;
  onDeleted: () => void;
};

/** Deletes the chosen visitors' visits, or every visit (`owner_delete_tracking`, D90). */
export function JourneysBulkBar({ groups, chosen, onChoose, onDeleted }: JourneysBulkBarProps) {
  const [ask, setAsk] = useState<'selected' | 'all' | null>(null);
  // A filter can hide ticked rows; only the rows shown count and get deleted.
  const picked = groups.filter((g) => chosen.has(g.id)).length;

  const run = async (all: boolean) => {
    if (!supabaseClient) return;
    const { data, error } = await supabaseClient.rpc('owner_delete_tracking', {
      p_visitor_ids: all ? null : visitorIdsOf(groups, chosen),
      p_all: all,
    });
    if (error) return showToast({ message: t.failed, tone: 'bad' });
    showToast({ message: t.deleted(Number(data ?? 0)) });
    onChoose(new Set());
    onDeleted();
  };

  return (
    <div className="toolbar jbulk" role="group" aria-label={t.label}>
      {picked ? (
        <>
          <span className="muted">{t.selected(picked)}</span>
          <button type="button" className="btn btn--sm" onClick={() => onChoose(new Set())}>
            {t.clear}
          </button>
          <button type="button" className="btn btn--sm btn--danger" onClick={() => setAsk('selected')}>
            {t.deleteSelected}
          </button>
        </>
      ) : null}
      <button type="button" className="btn btn--sm" disabled={!groups.length} onClick={() => onChoose(new Set(groups.map((g) => g.id)))}>
        {t.selectShown}
      </button>
      <button type="button" className="btn btn--sm btn--danger" onClick={() => setAsk('all')}>
        {t.deleteAll}
      </button>
      <ConfirmDialog
        open={ask !== null}
        title={ask === 'all' ? t.allTitle : t.selectedTitle(picked)}
        message={ask === 'all' ? t.allMessage : t.message}
        confirmLabel={journeysText.deleteConfirm}
        onConfirm={() => void run(ask === 'all')}
        onCancel={() => setAsk(null)}
      />
    </div>
  );
}
