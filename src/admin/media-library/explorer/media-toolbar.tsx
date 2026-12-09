import { Clipboard, FolderPlus, LayoutGrid, Menu } from 'runeicons-react';

import { mediaLibraryText as t } from '../media-library-text';
import { UploadButton } from '../upload/upload-button';
import type { PickedFile } from '../upload/upload-entries';
import type { MediaView } from './use-media-view';

type MediaToolbarProps = {
  view: MediaView;
  onView: (view: MediaView) => void;
  selectedCount: number;
  /** Items waiting on the clipboard that can be pasted here; 0 hides Paste. */
  pasteCount: number;
  onPaste: () => void;
  onNewFolder: () => void;
  onUpload: (picked: PickedFile[]) => void;
};

export function MediaToolbar(props: MediaToolbarProps) {
  const { view, onView } = props;
  return (
    <div className="toolbar">
      {props.selectedCount > 1 ? <span className="badge">{t.selected(props.selectedCount)}</span> : null}
      <div className="seg" role="group" aria-label={t.viewLabel}>
        <button type="button" aria-pressed={view === 'table'} aria-label={t.viewTable} onClick={() => onView('table')}>
          <Menu size={14} aria-hidden />
        </button>
        <button type="button" aria-pressed={view === 'grid'} aria-label={t.viewGrid} onClick={() => onView('grid')}>
          <LayoutGrid size={14} aria-hidden />
        </button>
      </div>
      {props.pasteCount ? (
        <button type="button" className="btn btn--sm" onClick={props.onPaste}>
          <Clipboard size={14} aria-hidden /> {t.actions.pasteHere(props.pasteCount)}
        </button>
      ) : null}
      <button type="button" className="btn btn--sm" onClick={props.onNewFolder}>
        <FolderPlus size={14} aria-hidden /> {t.newFolder}
      </button>
      <UploadButton onFiles={props.onUpload} />
    </div>
  );
}
