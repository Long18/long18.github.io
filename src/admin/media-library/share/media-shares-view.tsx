import type { SupabaseClient } from '@supabase/supabase-js';
import { useEffect, useState } from 'react';

import { showToast } from '../../kit/toast-store';
import { MediaError } from '../data/media-error';
import { listShares, revokeShare, type MediaShare } from '../data/media-share-rpc';
import { formatDate } from '../explorer/media-format';
import type { MediaIndex } from '../explorer/media-index';
import { mediaLibraryText as m } from '../media-library-text';
import { copyShareLink } from './copy-share-link';
import { isExpired, shareTargetName } from './share-state';
import { shareText as t } from './share-text';

const fail = (error: unknown) =>
  showToast({ tone: 'bad', message: m.errors[error instanceof MediaError ? error.code : 'unknown'] });

/** The Shared place: every link not revoked, how often it was opened, and Copy or Revoke. */
export function MediaSharesView({ client, index }: { client: SupabaseClient; index: MediaIndex }) {
  const [state, setState] = useState<{ tick: number; links: MediaShare[] | null; failed: boolean }>({
    tick: -1,
    links: null,
    failed: false,
  });
  const [tick, setTick] = useState(0);
  const [now] = useState(() => Date.now());

  useEffect(() => {
    let live = true;
    listShares(client).then(
      (links) => live && setState({ tick, links, failed: false }),
      () => live && setState({ tick, links: null, failed: true }),
    );
    return () => {
      live = false;
    };
  }, [client, tick]);

  const revoke = (link: MediaShare) =>
    revokeShare(client, link.id).then(() => {
      setTick((n) => n + 1);
      showToast({ message: t.revoked });
    }, fail);

  const links = state.links;
  return (
    <section className="card mlib-main" aria-labelledby="mlib-shares-h">
      <div className="card__head mlib-head">
        <h2 id="mlib-shares-h">{t.title}</h2>
      </div>
      <p className="card__body muted">{t.intro}</p>
      {state.failed ? (
        <p className="note note--bad" role="alert">
          {t.loadError}
        </p>
      ) : links === null ? null : links.length === 0 ? (
        <p className="mlib-empty">{t.empty}</p>
      ) : (
        <table className="table mlib-table">
          <thead>
            <tr>
              <th>{t.columns.item}</th>
              <th>{t.columns.link}</th>
              <th>{t.columns.state}</th>
              <th className="num">{t.columns.views}</th>
              <th>{t.columns.last}</th>
              <th aria-hidden />
            </tr>
          </thead>
          <tbody>
            {links.map((link) => {
              const name = shareTargetName(link, index);
              return (
                <tr key={link.id}>
                  <td className="mlib-col-name">{name ?? <span className="muted">{t.gone}</span>}</td>
                  <td>
                    <code className="mlib-share__token">/s/{link.token}</code>
                  </td>
                  <td>
                    {[
                      link.has_password ? t.locked : null,
                      link.allow_download ? null : t.noDownload,
                      link.expires_at ? (isExpired(link, now) ? t.expired : t.expiresOn(formatDate(link.expires_at))) : null,
                    ]
                      .filter(Boolean)
                      .join(' · ') || t.never}
                  </td>
                  <td className="num">{link.view_count}</td>
                  <td>{link.last_viewed_at ? formatDate(link.last_viewed_at) : t.never}</td>
                  <td className="mlib-row-actions">
                    <button type="button" className="btn btn--sm" aria-label={t.copyLabel(name ?? link.token)} onClick={() => copyShareLink(link.token)}>
                      {t.copy}
                    </button>
                    <button type="button" className="btn btn--sm" aria-label={t.revokeLabel(name ?? link.token)} onClick={() => void revoke(link)}>
                      {t.revoke}
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      )}
    </section>
  );
}
