import type { ReactNode } from 'react';
import { CircleAlert, CircleCheck, Pause, Play, RotateCcw, X } from 'runeicons-react';

import { mediaLibraryText as m } from '../media-library-text';
import type { UploadItem } from './upload-job';
import { cancelUpload, decideUpload, pauseUpload, resumeUpload, retryUpload } from './upload-store';

const t = m.upload;
/** Refused by the rules: the same file would fail again. */
const FINAL_ERRORS = new Set(['type_not_allowed', 'too_large']);
const CANCELLABLE = new Set(['queued', 'checking', 'duplicate', 'conflict', 'uploading', 'paused', 'failed']);

function IconButton({ label, onClick, children }: { label: string; onClick: () => void; children: ReactNode }) {
  return (
    <button type="button" className="icon-btn" aria-label={label} title={label} onClick={onClick}>
      {children}
    </button>
  );
}

export function UploadItemRow({ item }: { item: UploadItem }) {
  const { id, name, status } = item;
  const where = item.dirs.length ? `${item.dirs.join(' / ')} / ` : '';
  return (
    <li className="mlib-up" data-status={status}>
      <div className="mlib-up__line">
        {status === 'done' ? (
          <span className="mlib-up__ok">
            <CircleCheck size={16} aria-hidden />
          </span>
        ) : null}
        {status === 'failed' ? (
          <span className="mlib-up__bad">
            <CircleAlert size={16} aria-hidden />
          </span>
        ) : null}
        <span className="mlib-up__name" title={where + name}>
          {where ? <span className="muted">{where}</span> : null}
          {name}
        </span>
        <span className="mlib-up__status muted">{item.error ? m.errors[item.error] : t.status[status]}</span>
        <span className="mlib-up__actions">
          {status === 'uploading' ? (
            <IconButton label={t.pause(name)} onClick={() => pauseUpload(id)}>
              <Pause size={14} />
            </IconButton>
          ) : null}
          {status === 'paused' ? (
            <IconButton label={t.resume(name)} onClick={() => resumeUpload(id)}>
              <Play size={14} />
            </IconButton>
          ) : null}
          {status === 'failed' && !FINAL_ERRORS.has(item.error ?? '') ? (
            <IconButton label={t.retry(name)} onClick={() => retryUpload(id)}>
              <RotateCcw size={14} />
            </IconButton>
          ) : null}
          {CANCELLABLE.has(status) ? (
            <IconButton label={t.cancel(name)} onClick={() => cancelUpload(id)}>
              <X size={14} />
            </IconButton>
          ) : null}
        </span>
      </div>
      {status === 'uploading' || status === 'paused' ? (
        <progress className="mlib-up__bar" max={1} value={item.progress} aria-label={`${t.status[status]} ${name}`} />
      ) : null}
      {status === 'duplicate' ? (
        <div className="mlib-up__ask">
          <span>{t.duplicateOf(item.duplicateOf ?? '')}</span>
          <button type="button" className="btn btn--sm" onClick={() => decideUpload(id, 'upload_anyway')}>
            {t.uploadAnyway}
          </button>
          <button type="button" className="btn btn--sm" onClick={() => decideUpload(id, 'skip')}>
            {t.skip}
          </button>
        </div>
      ) : null}
      {status === 'conflict' ? (
        <div className="mlib-up__ask">
          <button type="button" className="btn btn--sm" onClick={() => decideUpload(id, 'replace')}>
            {t.replace}
          </button>
          <button type="button" className="btn btn--sm" onClick={() => decideUpload(id, 'keep_both')}>
            {t.keepBoth}
          </button>
          <button type="button" className="btn btn--sm" onClick={() => decideUpload(id, 'skip')}>
            {t.skip}
          </button>
        </div>
      ) : null}
    </li>
  );
}
