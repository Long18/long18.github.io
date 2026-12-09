import type { SupabaseClient } from '@supabase/supabase-js';
import { useState } from 'react';

import { ConfirmDialog } from '../../kit/confirm-dialog';
import { showToast } from '../../kit/toast-store';
import { MediaError } from '../data/media-error';
import { mergeAssets } from '../data/media-rpc';
import type { MediaAsset } from '../data/media-types';
import { formatBytes } from '../explorer/media-format';
import { folderPath, type MediaIndex } from '../explorer/media-index';
import { mediaLibraryText as m } from '../media-library-text';
import { healthText } from './health-text';
import type { DuplicateGroup } from './media-health';

const t = healthText.duplicates;

type HealthDuplicatesProps = { client: SupabaseClient; index: MediaIndex; groups: DuplicateGroup[]; refresh: () => void };

/** Sets of files with the same bytes; pick the one to keep and merge the rest into it. */
export function HealthDuplicates({ client, index, groups, refresh }: HealthDuplicatesProps) {
  // The kept file per group, when the owner picked another than the suggested one.
  const [kept, setKept] = useState<Record<string, string>>({});
  const [confirming, setConfirming] = useState<{ keep: MediaAsset; drop: MediaAsset[] } | null>(null);
  const where = (a: MediaAsset) => folderPath(index, a.folder_id).map((f) => f.name).join(' / ') || m.allFiles;

  const merge = async () => {
    if (!confirming) return;
    const { keep, drop } = confirming;
    setConfirming(null);
    try {
      const refs = await mergeAssets(client, keep.id, drop.map((a) => a.id));
      refresh();
      showToast({ message: t.merged(refs) });
    } catch (error) {
      showToast({ tone: 'bad', message: m.errors[error instanceof MediaError ? error.code : 'unknown'] });
    }
  };

  return (
    <section className="card mlib-health__card" aria-labelledby="mlib-health-dupes">
      <div className="card__head">
        <h3 id="mlib-health-dupes">
          {t.title} <span className="mlib-rail__count">{groups.length}</span>
        </h3>
      </div>
      <p className="card__body muted">{t.intro}</p>
      {groups.length === 0 ? (
        <p className="mlib-empty">{t.empty}</p>
      ) : (
        <ul className="mlib-health__groups">
          {groups.map((group) => {
            const files = [group.keep, ...group.others];
            const keepId = kept[group.checksum] ?? group.keep.id;
            const keep = files.find((a) => a.id === keepId) ?? group.keep;
            return (
              <li key={group.checksum} className="mlib-health__group">
                <fieldset>
                  <legend>{t.group(files.length, formatBytes(group.wasted))}</legend>
                  {files.map((a) => (
                    <label key={a.id} className="mlib-health__dupe">
                      <input
                        type="radio"
                        name={`keep-${group.checksum}`}
                        aria-label={t.keepLabel(a.name)}
                        checked={a.id === keepId}
                        onChange={() => setKept((k) => ({ ...k, [group.checksum]: a.id }))}
                      />
                      <span className="mlib-col-name">{a.name}</span>
                      <span className="muted">{where(a)}</span>
                      <span className="muted">{t.used(index.usage.get(a.id) ?? 0)}</span>
                    </label>
                  ))}
                </fieldset>
                <button
                  type="button"
                  className="btn btn--sm"
                  onClick={() => setConfirming({ keep, drop: files.filter((a) => a.id !== keep.id) })}
                >
                  {t.merge}
                </button>
              </li>
            );
          })}
        </ul>
      )}
      <ConfirmDialog
        open={confirming !== null}
        title={t.confirmTitle(confirming?.keep.name ?? '')}
        message={t.confirmBody(confirming?.drop.length ?? 0)}
        confirmLabel={t.merge}
        onConfirm={() => void merge()}
        onCancel={() => setConfirming(null)}
      />
    </section>
  );
}
