import type { SupabaseClient } from '@supabase/supabase-js';
import { useState } from 'react';
import { Folder, RotateCcw, Trash2 } from 'runeicons-react';

import { ConfirmDialog } from '../../kit/confirm-dialog';
import { showToast } from '../../kit/toast-store';
import { MediaError } from '../data/media-error';
import { deleteForever, restoreItems, runPurge } from '../data/media-rpc';
import { mediaLibraryText as m } from '../media-library-text';
import { formatBytes, formatDate } from './media-format';
import { folderPath, type MediaIndex } from './media-index';
import type { TrashRow } from './media-targets';

const t = m.trash;

type MediaTrashViewProps = { client: SupabaseClient; index: MediaIndex; rows: TrashRow[]; refresh: () => void };

const fail = (error: unknown) =>
  showToast({ tone: 'bad', message: m.errors[error instanceof MediaError ? error.code : 'unknown'] });

/** What the owner trashed: restore it, delete it for good, or empty the Trash. */
export function MediaTrashView({ client, index, rows, refresh }: MediaTrashViewProps) {
  const [confirming, setConfirming] = useState<TrashRow | 'all' | null>(null);
  const where = (row: TrashRow) =>
    row.restoreTo ? folderPath(index, row.restoreTo).map((f) => f.name).join(' / ') : t.gone;

  const restore = (row: TrashRow) =>
    restoreItems(client, [row.id])
      .then((n) => {
        refresh();
        showToast({ message: m.actions.restored(n) });
      })
      .catch(fail);

  const purge = async (ids: string[] | null) => {
    try {
      const n = await deleteForever(client, ids);
      refresh();
      // The rows are marked now; the objects go when the purge function runs. Ask it to run straight away.
      const ran = await runPurge(client).then(() => true, () => false);
      refresh();
      showToast({ message: ran ? t.deleted(n) : t.purgeLater });
    } catch (error) {
      fail(error);
    }
  };

  return (
    <section className="card mlib-main" aria-labelledby="mlib-trash-h">
      <div className="card__head mlib-head">
        <h2 id="mlib-trash-h">{t.title}</h2>
        {rows.length ? (
          <button type="button" className="btn btn--sm" onClick={() => setConfirming('all')}>
            <Trash2 size={14} aria-hidden /> {t.emptyTrash}
          </button>
        ) : null}
      </div>
      <p className="card__body muted mlib-trash-intro">{t.intro}</p>
      {rows.length === 0 ? (
        <p className="mlib-empty">{t.empty}</p>
      ) : (
        <table className="table mlib-table">
          <thead>
            <tr>
              <th>{t.columns.name}</th>
              <th className="num">{t.columns.size}</th>
              <th>{t.columns.deleted}</th>
              <th>{t.columns.left}</th>
              <th>{t.columns.restoresTo}</th>
              <th aria-hidden />
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.id}>
                <td className="mlib-col-name">
                  <span className="mlib-name">
                    {row.kind === 'folder' ? <Folder size={14} aria-hidden /> : null} {row.name}
                  </span>
                  {row.kind === 'folder' ? <span className="muted"> · {m.folderItems(row.items)}</span> : null}
                </td>
                <td className="num">{formatBytes(row.size)}</td>
                <td>{formatDate(row.deletedAt)}</td>
                <td>{t.daysLeft(row.daysLeft)}</td>
                <td>{where(row)}</td>
                <td className="mlib-row-actions">
                  <button type="button" className="btn btn--sm" aria-label={t.restore(row.name)} onClick={() => void restore(row)}>
                    <RotateCcw size={14} aria-hidden /> {t.restoreShort}
                  </button>
                  <button type="button" className="btn btn--sm" aria-label={t.deleteForever(row.name)} onClick={() => setConfirming(row)}>
                    {t.deleteShort}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
      <ConfirmDialog
        open={confirming !== null}
        title={confirming === 'all' ? t.confirmEmptyTitle : t.confirmOneTitle(confirming?.name ?? '')}
        message={confirming === 'all' ? t.confirmEmptyBody(rows.length) : t.confirmOneBody}
        confirmLabel={confirming === 'all' ? t.emptyTrash : t.deleteShort}
        onConfirm={() => void purge(confirming === 'all' ? null : confirming ? [confirming.id] : [])}
        onCancel={() => setConfirming(null)}
      />
    </section>
  );
}
