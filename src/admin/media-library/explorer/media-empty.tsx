import { FolderPlus } from 'runeicons-react';

import { mediaLibraryText as t } from '../media-library-text';

/** An empty folder. Upload joins New folder here when uploads arrive (phase 5). */
export function MediaEmpty({ onNewFolder }: { onNewFolder: () => void }) {
  return (
    <div className="mlib-empty">
      <p className="mlib-empty__title">{t.emptyTitle}</p>
      <p className="muted">{t.emptyBody}</p>
      <button type="button" className="btn btn--sm" onClick={onNewFolder}>
        <FolderPlus size={14} aria-hidden /> {t.newFolder}
      </button>
    </div>
  );
}
