import type { SupabaseClient } from '@supabase/supabase-js';
import { useState } from 'react';

import { showToast } from '../../kit/toast-store';
import { logAction } from '../data/media-rpc';
import type { MediaSelection } from '../data/media-types';
import { mediaPublicUrl } from '../data/media-url';
import { formatBytes } from '../explorer/media-format';
import type { MediaIndex } from '../explorer/media-index';
import { toolsText as t } from '../tools/tools-text';
import { ZIP_WARN_BYTES, buildZip, zipEntries, type ZipEntry } from './media-zip';

function save(href: string, name: string) {
  const a = document.createElement('a');
  a.href = href;
  a.download = name;
  a.click();
}

type Pending = { entries: ZipEntry[]; name: string; selection: MediaSelection } | null;

/** Download one file from its public URL, or several (and folders) as one zip; both are logged to Activity. */
export function useMediaDownload(client: SupabaseClient, index: MediaIndex) {
  const [progress, setProgress] = useState<string | null>(null);
  const [pending, setPending] = useState<Pending>(null);

  const zip = async ({ entries, name, selection }: NonNullable<Pending>) => {
    setPending(null);
    setProgress(t.zip.building(0, entries.length));
    try {
      const blob = await buildZip(
        entries,
        (key) => fetch(mediaPublicUrl(client, key)),
        (done) => setProgress(t.zip.building(done, entries.length)),
      );
      const href = URL.createObjectURL(blob);
      save(href, name);
      setTimeout(() => URL.revokeObjectURL(href), 60_000);
      showToast({ message: t.zip.done(entries.length) });
      void logAction(client, 'download_zip', 'selection', null, { ...selection, files: entries.length, bytes: blob.size }).catch(() => {});
    } catch {
      showToast({ message: t.zip.failed, tone: 'bad' });
    } finally {
      setProgress(null);
    }
  };

  const download = (selection: MediaSelection) => {
    const assets = new Map([...index.childAssets.values()].flat().map((a) => [a.id, a]));
    const only = selection.folderIds.length === 0 && selection.assetIds.length === 1 ? assets.get(selection.assetIds[0]!) : undefined;
    if (only) {
      save(`${mediaPublicUrl(client, only.storage_path)}?download=${encodeURIComponent(only.name)}`, only.name);
      void logAction(client, 'download', 'asset', only.id, { name: only.name }).catch(() => {});
      return;
    }
    const entries = zipEntries(index, selection);
    if (!entries.length) return showToast({ message: t.zip.empty, tone: 'bad' });
    const folder = selection.folderIds.length === 1 && !selection.assetIds.length ? index.folders.get(selection.folderIds[0]!) : undefined;
    const next = { entries, name: `${folder?.name ?? 'media'}.zip`, selection };
    const bytes = entries.reduce((n, e) => n + e.size, 0);
    if (bytes > ZIP_WARN_BYTES) setPending(next);
    else void zip(next);
  };

  return {
    download,
    progress,
    big: pending
      ? {
          message: t.zip.big(formatBytes(pending.entries.reduce((n, e) => n + e.size, 0))),
          confirm: () => void zip(pending),
          cancel: () => setPending(null),
        }
      : null,
  };
}
