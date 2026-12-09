import { useState } from 'react';
import { ChevronDown, ChevronUp } from 'runeicons-react';

import { mediaLibraryText as m } from '../media-library-text';
import { UploadItemRow } from './upload-item-row';
import { clearFinishedUploads, decideAllConflicts, useUploadStore } from './upload-store';

const t = m.upload;

/** Floating list of uploads, on every admin page while any are listed. */
export function UploadQueuePanel() {
  const items = useUploadStore((s) => s.items);
  const [open, setOpen] = useState(true);
  if (!items.length) return null;

  const done = items.filter((it) => it.status === 'done').length;
  const counted = items.filter((it) => it.status !== 'skipped' && it.status !== 'cancelled').length;
  const conflicts = items.filter((it) => it.status === 'conflict').length;
  const finished = items.some((it) => ['done', 'skipped', 'cancelled'].includes(it.status));

  return (
    <section className="card mlib-uploads" aria-labelledby="mlib-uploads-h">
      <div className="card__head">
        <h2 id="mlib-uploads-h">
          {t.panel} <span className="muted">{t.summary(done, counted)}</span>
        </h2>
        <div className="toolbar">
          {finished ? (
            <button type="button" className="btn btn--sm" onClick={clearFinishedUploads}>
              {t.clearFinished}
            </button>
          ) : null}
          <button
            type="button"
            className="icon-btn"
            aria-expanded={open}
            aria-label={open ? t.hide : t.show}
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <ChevronDown size={16} /> : <ChevronUp size={16} />}
          </button>
        </div>
      </div>
      <p className="sr-only" role="status">
        {t.summary(done, counted)}
      </p>
      {open ? (
        <div className="card__body mlib-uploads__body">
          {conflicts > 1 ? (
            <div className="mlib-up__ask">
              <span>{t.allConflicts}</span>
              <button type="button" className="btn btn--sm" onClick={() => decideAllConflicts('replace')}>
                {t.replace}
              </button>
              <button type="button" className="btn btn--sm" onClick={() => decideAllConflicts('keep_both')}>
                {t.keepBoth}
              </button>
              <button type="button" className="btn btn--sm" onClick={() => decideAllConflicts('skip')}>
                {t.skip}
              </button>
            </div>
          ) : null}
          <ul className="mlib-up-list">
            {items.map((item) => (
              <UploadItemRow key={item.id} item={item} />
            ))}
          </ul>
        </div>
      ) : null}
    </section>
  );
}
