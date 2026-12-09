import type { SupabaseClient } from '@supabase/supabase-js';
import { useState } from 'react';
import { Trash2 } from 'runeicons-react';

import { showToast } from '../../kit/toast-store';
import { MediaError } from '../data/media-error';
import { restoreItems, trashItems } from '../data/media-rpc';
import type { MediaAsset } from '../data/media-types';
import { formatBytes, formatDate } from '../explorer/media-format';
import { folderPath, type MediaIndex } from '../explorer/media-index';
import { mediaLibraryText as m } from '../media-library-text';
import { healthText } from './health-text';

const t = healthText.unused;
const fail = (error: unknown) =>
  showToast({ tone: 'bad', message: m.errors[error instanceof MediaError ? error.code : 'unknown'] });

type HealthUnusedProps = { client: SupabaseClient; index: MediaIndex; assets: MediaAsset[]; refresh: () => void };

/** Files nothing uses, to pick and move to the Trash in one go (with Undo). */
export function HealthUnused({ client, index, assets, refresh }: HealthUnusedProps) {
  const [picked, setPicked] = useState<ReadonlySet<string>>(new Set());
  const chosen = assets.filter((a) => picked.has(a.id));
  const all = assets.length > 0 && chosen.length === assets.length;
  const toggle = (id: string) =>
    setPicked((s) => {
      const next = new Set(s);
      if (!next.delete(id)) next.add(id);
      return next;
    });
  const where = (a: MediaAsset) => folderPath(index, a.folder_id).map((f) => f.name).join(' / ') || m.allFiles;

  const trash = async () => {
    const ids = chosen.map((a) => a.id);
    try {
      const n = await trashItems(client, { folderIds: [], assetIds: ids });
      setPicked(new Set());
      refresh();
      showToast({
        message: m.actions.trashed(n),
        action: {
          label: m.actions.undo,
          run: () =>
            void restoreItems(client, ids)
              .then((r) => {
                refresh();
                showToast({ message: m.actions.restored(r) });
              })
              .catch(fail),
        },
      });
    } catch (error) {
      fail(error);
    }
  };

  return (
    <section className="card mlib-health__card" aria-labelledby="mlib-health-unused">
      <div className="card__head">
        <h3 id="mlib-health-unused">
          {t.title} <span className="mlib-rail__count">{assets.length}</span>
        </h3>
        {chosen.length ? (
          <button type="button" className="btn btn--sm" onClick={() => void trash()}>
            <Trash2 size={14} aria-hidden />{' '}
            {t.trash(chosen.length, formatBytes(chosen.reduce((n, a) => n + (a.size_bytes ?? 0), 0)))}
          </button>
        ) : null}
      </div>
      <p className="card__body muted">{t.intro}</p>
      {assets.length === 0 ? (
        <p className="mlib-empty">{t.empty}</p>
      ) : (
        <div className="mlib-health__scroll">
          <table className="table mlib-table">
            <thead>
              <tr>
                <th className="mlib-col-check">
                  <input
                    type="checkbox"
                    aria-label={t.selectAll}
                    checked={all}
                    onChange={() => setPicked(all ? new Set() : new Set(assets.map((a) => a.id)))}
                  />
                </th>
                <th>{t.columns.name}</th>
                <th>{t.columns.folder}</th>
                <th className="num">{t.columns.size}</th>
                <th>{t.columns.added}</th>
              </tr>
            </thead>
            <tbody>
              {assets.map((a) => (
                <tr key={a.id} aria-selected={picked.has(a.id)}>
                  <td className="mlib-col-check">
                    <input type="checkbox" aria-label={t.select(a.name)} checked={picked.has(a.id)} onChange={() => toggle(a.id)} />
                  </td>
                  <td className="mlib-col-name">{a.name}</td>
                  <td className="muted">{where(a)}</td>
                  <td className="num">{formatBytes(a.size_bytes ?? 0)}</td>
                  <td>{formatDate(a.created_at)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
