import { Fragment, useEffect, useState } from 'react';
import { Link } from 'react-router';

import { supabaseClient } from '../../supabase-client';
import { ConfirmDialog } from '../../kit/confirm-dialog';
import { formatDateTime } from '../enhanced-data';

import { JourneysStepsTable } from './journeys-steps-table';
import {
  formatDurationMs,
  parseStepEvents,
  sortSteps,
  stepsDurationMs,
  type JourneySessionRow,
  type StepEvent,
} from './journeys-logic';
import { SkeletonTable } from '../../kit/skeleton-table';
import { journeysText as t } from './journeys-text';
import './journeys-kv.css';

type JourneysDetailViewProps = {
  session: JourneySessionRow;
  onIgnoredChange: (ignored: boolean) => void;
  onDeleted: () => void;
};

export function JourneysDetailView({ session, onIgnoredChange, onDeleted }: JourneysDetailViewProps) {
  const client = supabaseClient;
  const [steps, setSteps] = useState<StepEvent[] | null>(null);
  const [ignored, setIgnored] = useState(session.ignored);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [note, setNote] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const signedIn = Boolean(session.user_id);

  useEffect(() => {
    if (!client) return;
    let cancelled = false;
    void client.rpc('owner_insights_session_steps', { p_session_id: session.id }).then(({ data, error }) => {
      if (cancelled) return;
      setSteps(error ? [] : sortSteps(parseStepEvents(data)));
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

  const fields: Array<[string, string]> = [
    [t.visitor, `${session.user_id ? t.signedIn : t.anonymous} · ${session.visitor_id}`],
    [t.source, session.source],
    [t.campaign, session.campaign],
    [t.device, session.device_type || t.unknown],
    [t.started, formatDateTime(session.started_at)],
    [t.duration, steps ? formatDurationMs(stepsDurationMs(steps)) : t.unknown],
    [t.pages, String(session.pages)],
    [t.events, String(session.events)],
  ];

  return (
    <>
      <dl className="kv">
        {fields.map(([label, value]) => (
          <Fragment key={label}>
            <dt>{label}</dt>
            <dd>{value}</dd>
          </Fragment>
        ))}
      </dl>
      {session.visitor_id ? (
        <div className="adm-actions" style={{ marginTop: 'var(--space-4)' }}>
          <Link className="btn btn--sm" to={`/admin/insights?tab=journey&visitor=${encodeURIComponent(session.visitor_id)}`}>
            {t.openTimeline}
          </Link>
        </div>
      ) : null}

      <h3 className="kv-heading">{t.stepsTitle}</h3>
      {steps === null ? <SkeletonTable label={t.loadingSteps} columns={3} rows={4} /> : null}
      {steps?.length === 0 ? <p className="muted">{t.noSteps}</p> : null}
      {steps && steps.length > 0 ? <JourneysStepsTable steps={steps} /> : null}

      <div className="adm-actions" style={{ marginTop: 'var(--space-6)' }}>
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
