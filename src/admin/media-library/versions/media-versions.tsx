import type { SupabaseClient } from '@supabase/supabase-js';
import { useEffect, useState } from 'react';

import { showToast } from '../../kit/toast-store';
import { MediaError } from '../data/media-error';
import { listVersions, restoreVersion, type MediaVersion } from '../data/media-share-rpc';
import type { MediaAsset } from '../data/media-types';
import { formatBytes, formatDate } from '../explorer/media-format';
import { mediaLibraryText as m } from '../media-library-text';
import { shareText } from '../share/share-text';

const t = shareText.versions;
const fail = (error: unknown) =>
  showToast({ tone: 'bad', message: m.errors[error instanceof MediaError ? error.code : 'unknown'] });

type MediaVersionsProps = { client: SupabaseClient; asset: MediaAsset; refresh: () => void };

/** Earlier versions of a file kept by Replace; Restore makes one current again, with Undo. */
export function MediaVersions({ client, asset, refresh }: MediaVersionsProps) {
  const [loaded, setLoaded] = useState<{ key: string; list: MediaVersion[] } | null>(null);
  const key = `${asset.id}:${asset.storage_path}`;

  useEffect(() => {
    let live = true;
    listVersions(client, asset.id).then((list) => live && setLoaded({ key, list }), fail);
    return () => {
      live = false;
    };
  }, [client, asset.id, key]);

  const restore = async (version: number, back: number) => {
    try {
      const refs = await restoreVersion(client, asset.id, version);
      refresh();
      showToast({
        message: t.restored(version, refs),
        action: { label: m.actions.undo, run: () => void restoreVersion(client, asset.id, back).then(refresh, fail) },
      });
    } catch (error) {
      fail(error);
    }
  };

  const list = loaded?.key === key ? loaded.list : null;
  if (!list) return null;
  return (
    <>
      <h3 className="mlib-preview__h">{t.title}</h3>
      {list.length < 2 ? (
        <p className="muted">{t.single}</p>
      ) : (
        <ul className="mlib-versions">
          {list.map((v) => (
            <li key={v.version}>
              <span>
                <b>{t.version(v.version)}</b>
                <span className="muted">
                  {' '}
                  · {formatDate(v.created_at)} · {formatBytes(v.size_bytes ?? 0)}
                </span>
              </span>
              {v.storage_path === asset.storage_path ? (
                <span className="badge">{t.current}</span>
              ) : (
                <button
                  type="button"
                  className="btn btn--sm"
                  aria-label={t.restoreLabel(v.version)}
                  onClick={() => void restore(v.version, asset.current_version)}
                >
                  {t.restore}
                </button>
              )}
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
