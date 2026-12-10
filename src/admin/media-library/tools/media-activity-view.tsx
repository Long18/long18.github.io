import type { SupabaseClient } from '@supabase/supabase-js';
import { useEffect, useState } from 'react';

import { showToast } from '../../kit/toast-store';
import { formatDateTime } from '../explorer/media-format';
import type { MediaIndex } from '../explorer/media-index';
import { ACTIVITY_PAGE, activityCsv, activityDetail, activityItem, activityPage, allActivity, type ActivityFilters, type ActivityRow } from './media-activity';
import { toolsText } from './tools-text';

const t = toolsText.activity;
// The actions the media functions log (private.media_audit and media_log).
const ACTIONS = ['upload', 'replace', 'restore_version', 'create', 'rename', 'move', 'copy', 'trash', 'restore', 'delete_forever', 'purge', 'merge', 'tag', 'untag', 'share', 'unshare', 'download', 'download_zip', 'settings'];

type Loaded = { key: string; rows: ActivityRow[]; more: boolean; error: boolean };

/** The audit log: who changed what and when, with filters and a CSV of everything that matches. */
export function MediaActivityView({ client, index }: { client: SupabaseClient; index: MediaIndex }) {
  const [filters, setFilters] = useState<ActivityFilters>({ action: '', from: '', to: '' });
  const [loaded, setLoaded] = useState<Loaded | null>(null);
  const key = JSON.stringify(filters);
  const current = loaded?.key === key ? loaded : null;

  const load = (on: string, from: number, before: ActivityRow[], live = () => true) =>
    activityPage(client, JSON.parse(on) as ActivityFilters, from).then(({ data, error }) => {
      if (live()) setLoaded({ key: on, rows: [...before, ...(data ?? [])], more: data?.length === ACTIVITY_PAGE, error: Boolean(error) });
    });
  useEffect(() => {
    let live = true;
    activityPage(client, JSON.parse(key) as ActivityFilters, 0).then(({ data, error }) => {
      if (live) setLoaded({ key, rows: data ?? [], more: data?.length === ACTIVITY_PAGE, error: Boolean(error) });
    });
    return () => {
      live = false;
    };
  }, [client, key]);

  const exportCsv = async () => {
    const { data, error } = await allActivity(client, filters);
    if (error) return showToast({ message: t.error, tone: 'bad' });
    const href = URL.createObjectURL(new Blob([activityCsv(data, index)], { type: 'text/csv;charset=utf-8' }));
    const a = document.createElement('a');
    a.href = href;
    a.download = `media-activity-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(href), 60_000);
  };
  const set = (patch: Partial<ActivityFilters>) => setFilters({ ...filters, ...patch });

  return (
    <section className="card mlib-main" aria-labelledby="mlib-activity">
      <div className="card__head mlib-head">
        <div>
          <h2 id="mlib-activity">{t.title}</h2>
          <p className="muted">{t.lead}</p>
        </div>
        <div className="toolbar">
          <select className="select" aria-label={t.action} value={filters.action} onChange={(e) => set({ action: e.target.value })}>
            <option value="">{t.anyAction}</option>
            {ACTIONS.map((a) => (
              <option key={a} value={a}>
                {a.replaceAll('_', ' ')}
              </option>
            ))}
          </select>
          <input className="input" type="date" aria-label={t.from} value={filters.from} onChange={(e) => set({ from: e.target.value })} />
          <input className="input" type="date" aria-label={t.to} value={filters.to} onChange={(e) => set({ to: e.target.value })} />
          <button type="button" className="btn btn--sm" disabled={!current?.rows.length} onClick={() => void exportCsv()}>
            {t.export}
          </button>
        </div>
      </div>
      <div className="card__body mlib-list" aria-busy={!current}>
        {!current ? (
          <p className="muted">{t.loading}</p>
        ) : current.error ? (
          <p className="note note--bad" role="alert">
            {t.error}
          </p>
        ) : current.rows.length === 0 ? (
          <p className="muted">{t.none}</p>
        ) : (
          <table className="table mlib-table">
            <thead>
              <tr>
                {(['when', 'action', 'item', 'detail'] as const).map((c) => (
                  <th key={c}>{t.columns[c]}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {current.rows.map((r) => (
                <tr key={r.id}>
                  <td>{formatDateTime(r.created_at)}</td>
                  <td>{r.action.replaceAll('_', ' ')}</td>
                  <td className="mlib-col-name">{activityItem(r, index)}</td>
                  <td className="muted mlib-activity__detail">{activityDetail(r, index)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
        {current?.more ? (
          <button type="button" className="btn btn--sm" onClick={() => void load(key, current.rows.length, current.rows)}>
            {t.more}
          </button>
        ) : null}
      </div>
    </section>
  );
}
