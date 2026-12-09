import { FolderPlus } from 'runeicons-react';

import { mediaLibraryText as t } from '../media-library-text';
import { UploadButton } from '../upload/upload-button';
import type { PickedFile } from '../upload/upload-entries';

/** An empty folder: upload into it or make a sub-folder. */
export function MediaEmpty({ onNewFolder, onUpload }: { onNewFolder: () => void; onUpload: (picked: PickedFile[]) => void }) {
  return (
    <div className="mlib-empty">
      <p className="mlib-empty__title">{t.emptyTitle}</p>
      <p className="muted">{t.emptyBody}</p>
      <div className="toolbar">
        <UploadButton onFiles={onUpload} />
        <button type="button" className="btn btn--sm" onClick={onNewFolder}>
          <FolderPlus size={14} aria-hidden /> {t.newFolder}
        </button>
      </div>
    </div>
  );
}
