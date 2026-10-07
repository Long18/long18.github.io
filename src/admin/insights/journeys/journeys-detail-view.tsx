import { useEffect, useState } from 'react';

import { supabaseClient } from '../../supabase-client';
import { ConfirmDialog } from '../../kit/confirm-dialog';

import {
  buildJourneyStepLines,
  journeyMetaLine,
  parseStepEvents,
  type JourneySessionRow,
} from './journeys-logic';
import { journeysText as t } from './journeys-text';

type JourneysDetailViewProps = {
  session: JourneySessionRow;
  onIgnoredChange: (ignored: boolean) => void;
  onDeleted: () => void;
};

export function JourneysDetailView({ session, onIgnoredChange, onDeleted }: JourneysDetailViewProps) {
  const client = supabaseClient;
  const [stepsText, setStepsText] = useState<string | null>(null);
  const [ignored, setIgnored] = useState(session.ignored);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [note, setNote] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const signedIn = Boolean(session.user_id);
  const loadingSteps = stepsText === null;

  useEffect(() => {
    if (!client) return;
    let cancelled = false;
    void client.rpc('owner_insights_session_steps', { p_session_id: session.id }).then(({ data, error }) => {
      if (cancelled) return;
      if (error) {
        setStepsText('');
        return;
      }
      const lines = buildJourneyStepLines(parseStepEvents(data));
      setStepsText(lines.join('\n'));
    });
    return () => {
      cancelled = true;
    };
  }, [client, session.id]);

  const onToggleIgnore = async (next: boolean) => {
    if (!client || !session.user_id) return;
    setBusy(true);
    setNote(null);
    const rpc = next ? 'owner_ignore_visitor' : 'owner_unignore_visitor';
    const { error } = await client.rpc(rpc, { p_user_id: session.user_id });
    setBusy(false);
    if (error) {
      setNote(t.stopFailed);
      return;
    }
    setIgnored(next);
    onIgnoredChange(next);
    setNote(next ? t.trackingStopped : t.trackingResumed);
  };

  const onDelete = async () => {
    if (!client) return;
    setBusy(true);
    setNote(null);
    const { error } = await client.rpc('owner_delete_visitor_data', { p_visitor_id: session.visitor_id });
    setBusy(false);
    if (error) {
      setNote(t.deleteFailed);
      return;
    }
    setNote(t.dataDeleted);
    onDeleted();
  };

  return (
    <>
      <p className="journey__meta">
        {journeyMetaLine(session.source, session.campaign, session.started_at, session.device_type)}
      </p>
      {loadingSteps ? <p className="muted">{t.loading}</p> : null}
      {!loadingSteps && stepsText ? (
        <output className="journey__steps" aria-live="polite">
          {stepsText}
        </output>
      ) : null}
      <div className="adm-actions" style={{ marginTop: 'var(--space-4)' }}>
        <label className="switch" title={signedIn ? undefined : t.stopTrackingHint}>
          <input
            type="checkbox"
            checked={ignored}
            disabled={!signedIn || busy}
            onChange={(e) => void onToggleIgnore(e.target.checked)}
          />
          {t.stopTracking}
        </label>
        <button className="btn btn--sm btn--danger" type="button" disabled={busy} onClick={() => setConfirmDelete(true)}>
          {t.deleteData}
        </button>
      </div>
      {note ? (
        <p className="note" role="status">
          {note}
        </p>
      ) : null}
      <ConfirmDialog
        open={confirmDelete}
        title={t.deleteTitle}
        message={t.deleteMessage}
        confirmLabel={t.deleteConfirm}
        onConfirm={() => void onDelete()}
        onCancel={() => setConfirmDelete(false)}
      />
    </>
  );
}