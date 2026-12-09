import type { SupabaseClient } from '@supabase/supabase-js';
import { useEffect, useState } from 'react';

import { Button } from '../../../components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '../../../components/ui/dialog';
import { showToast } from '../../kit/toast-store';
import { MediaError } from '../data/media-error';
import { createShare, listShares, revokeShare, type MediaShare, type ShareTarget } from '../data/media-share-rpc';
import { formatDate } from '../explorer/media-format';
import { mediaLibraryText as m } from '../media-library-text';
import { copyShareLink } from './copy-share-link';
import { expiryFrom, isExpired, type ExpiryChoice } from './share-state';
import { shareText as t } from './share-text';

const fail = (error: unknown) =>
  showToast({ tone: 'bad', message: m.errors[error instanceof MediaError ? error.code : 'unknown'] });

type ShareDialogProps = { client: SupabaseClient; target: ShareTarget; onClose: () => void };

/** Make a link to one file or folder, and see, copy or revoke the links it already has. */
export function ShareDialog({ client, target, onClose }: ShareDialogProps) {
  const [links, setLinks] = useState<MediaShare[] | null>(null);
  const [tick, setTick] = useState(0);
  const [password, setPassword] = useState('');
  const [expiry, setExpiry] = useState<ExpiryChoice>('never');
  const [allowDownload, setAllowDownload] = useState(true);
  const [busy, setBusy] = useState(false);
  const [now] = useState(() => Date.now());

  useEffect(() => {
    let live = true;
    listShares(client, target).then((list) => live && setLinks(list), fail);
    return () => {
      live = false;
    };
  }, [client, target, tick]);

  const create = async () => {
    setBusy(true);
    try {
      const made = await createShare(client, target, {
        password: password.trim() ? password : null,
        expiresAt: expiryFrom(expiry, Date.now()),
        allowDownload,
      });
      setPassword('');
      setTick((n) => n + 1);
      copyShareLink(made.token);
    } catch (error) {
      fail(error);
    } finally {
      setBusy(false);
    }
  };

  const revoke = (link: MediaShare) =>
    revokeShare(client, link.id).then(() => {
      setTick((n) => n + 1);
      showToast({ message: t.revoked });
    }, fail);

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="mlib-share">
        <DialogHeader>
          <DialogTitle>{t.dialogTitle(target.name)}</DialogTitle>
          <DialogDescription>{t.publicNote}</DialogDescription>
        </DialogHeader>
        {/* The dialog renders outside the admin tree: this wrapper brings the admin controls' styles in. */}
        <div className="admin-root mlib-share__root">
          <form
            className="mlib-share__form"
            onSubmit={(e) => {
              e.preventDefault();
              void create();
            }}
          >
            <label className="field">
              <span>{t.password}</span>
              <input className="input" type="password" autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} />
            </label>
            <label className="field">
              <span>{t.expires}</span>
              <select className="select" value={expiry} onChange={(e) => setExpiry(e.target.value as ExpiryChoice)}>
                {(Object.keys(t.expiry) as ExpiryChoice[]).map((key) => (
                  <option key={key} value={key}>
                    {t.expiry[key]}
                  </option>
                ))}
              </select>
            </label>
            <label className="switch">
              <input type="checkbox" checked={allowDownload} onChange={(e) => setAllowDownload(e.target.checked)} />
              {t.allowDownload}
            </label>
            <button type="submit" className="btn btn--primary btn--sm" disabled={busy}>
              {busy ? t.creating : t.create}
            </button>
          </form>
          <h3 className="mlib-preview__h">{t.active}</h3>
          {links === null ? null : links.length === 0 ? (
            <p className="muted">{t.none}</p>
          ) : (
            <ul className="mlib-share__links">
              {links.map((link) => (
                <li key={link.id}>
                  <code className="mlib-share__token">/s/{link.token}</code>
                  <span className="muted">
                    {[
                      formatDate(link.created_at),
                      t.views(link.view_count),
                      link.has_password ? t.locked : null,
                      link.allow_download ? null : t.noDownload,
                      link.expires_at ? (isExpired(link, now) ? t.expired : t.expiresOn(formatDate(link.expires_at))) : null,
                    ]
                      .filter(Boolean)
                      .join(' · ')}
                  </span>
                  <span className="toolbar">
                    <button type="button" className="btn btn--sm" aria-label={t.copyLabel(target.name)} onClick={() => copyShareLink(link.token)}>
                      {t.copy}
                    </button>
                    <button type="button" className="btn btn--sm" aria-label={t.revokeLabel(target.name)} onClick={() => void revoke(link)}>
                      {t.revoke}
                    </button>
                  </span>
                </li>
              ))}
            </ul>
          )}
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
