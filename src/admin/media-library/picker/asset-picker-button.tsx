import { useState } from 'react';
import { FolderOpen } from 'runeicons-react';

import type { LibraryFile } from '../data/library-upload';
import { mediaLibraryText as m } from '../media-library-text';
import { AssetPicker } from './asset-picker';
import type { PickerAccept, PickerType } from './picker-assets';

type AssetPickerButtonProps = {
  accept: PickerAccept;
  multiple?: boolean;
  /** Opens with this type filter (Video URL uses `video`). */
  initialType?: PickerType;
  uploadDirs: () => Promise<string[]>;
  disabled?: boolean;
  onPick: (files: LibraryFile[]) => void;
};

/** "Choose from library" (or "Add from library" for several) and the picker it opens. */
export function AssetPickerButton({
  accept,
  multiple,
  initialType,
  uploadDirs,
  disabled,
  onPick,
}: AssetPickerButtonProps) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" className="btn btn--sm" disabled={disabled} onClick={() => setOpen(true)}>
        <FolderOpen size={14} aria-hidden /> {multiple ? m.picker.openMany : m.picker.open}
      </button>
      {open ? (
        <AssetPicker
          accept={accept}
          multiple={multiple}
          initialType={initialType}
          uploadDirs={uploadDirs}
          onCancel={() => setOpen(false)}
          onPick={(files) => {
            setOpen(false);
            onPick(files);
          }}
        />
      ) : null}
    </>
  );
}
