import type { SupabaseClient } from '@supabase/supabase-js';
import { useState } from 'react';

import { Button } from '../../../components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '../../../components/ui/dialog';
import { showToast } from '../../kit/toast-store';
import { MediaError } from '../data/media-error';
import { tagAssets } from '../data/media-marks-rpc';
import type { MediaIndex } from '../explorer/media-index';
import { mediaLibraryText } from '../media-library-text';
import { toolsText } from './tools-text';

const t = toolsText.tags;

type TagDialogProps = { client: SupabaseClient; index: MediaIndex; assetIds: string[]; refresh: () => void; onClose: () => void };

/** Put tags on the chosen files or take them off; a tag on only some of them says how many. */
export function TagDialog({ client, index, assetIds, refresh, onClose }: TagDialogProps) {
  const [name, setName] = useState('');
  const [busy, setBusy] = useState(false);
  const counts = new Map<string, number>();
  for (const id of assetIds) for (const tag of index.tags.get(id) ?? []) counts.set(tag, (counts.get(tag) ?? 0) + 1);
  const run = async (tag: string, on: boolean) => {
    setBusy(true);
    try {
      await tagAssets(client, assetIds, tag, on);
      if (on) setName('');
      refresh();
    } catch (error) {
      showToast({ message: mediaLibraryText.errors[error instanceof MediaError ? error.code : 'unknown'], tone: 'bad' });
    } finally {
      setBusy(false);
    }
  };

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="mlib-share">
        <DialogHeader>
          <DialogTitle>{t.title(assetIds.length)}</DialogTitle>
          <DialogDescription>{assetIds.length ? t.lead : t.folderOnly}</DialogDescription>
        </DialogHeader>
        <div className="admin-root mlib-share__root">
          {counts.size ? (
            <ul className="mlib-tags">
              {[...counts].sort(([a], [b]) => a.localeCompare(b)).map(([tag, n]) => (
                <li key={tag} className="mlib-marks__tag">
                  {tag}
                  {n < assetIds.length ? <span className="muted"> {t.some(n)}</span> : null}
                  <button type="button" className="mlib-tags__x" aria-label={t.remove(tag)} disabled={busy} onClick={() => void run(tag, false)}>
                    ×
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <p className="muted">{t.none}</p>
          )}
          {assetIds.length ? (
            <form
              className="mlib-share__form"
              onSubmit={(e) => {
                e.preventDefault();
                if (name.trim()) void run(name, true);
              }}
            >
              <label className="field">
                <span>{t.name}</span>
                <input className="input" list="mlib-tag-names" maxLength={40} value={name} onChange={(e) => setName(e.target.value)} />
                <datalist id="mlib-tag-names">
                  {index.tagNames.map((tag) => (
                    <option key={tag} value={tag} />
                  ))}
                </datalist>
              </label>
              <button type="submit" className="btn btn--primary btn--sm" disabled={busy || !name.trim()}>
                {t.add}
              </button>
            </form>
          ) : null}
        </div>
        <DialogFooter>
          <Button type="button" variant="outline" onClick={onClose}>
            {t.close}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
