import { useRef } from 'react';
import { CloudUpload } from 'runeicons-react';

import { mediaLibraryText as t } from '../media-library-text';
import { filesFromInput, type PickedFile } from './upload-entries';
import { UPLOAD_ACCEPT } from './upload-rules';

export function UploadButton({ onFiles }: { onFiles: (picked: PickedFile[]) => void }) {
  const input = useRef<HTMLInputElement>(null);
  return (
    <>
      <button type="button" className="btn btn--sm btn--primary" onClick={() => input.current?.click()}>
        <CloudUpload size={14} aria-hidden /> {t.upload.button}
      </button>
      <input
        ref={input}
        type="file"
        multiple
        hidden
        accept={UPLOAD_ACCEPT}
        onChange={(e) => {
          if (e.target.files?.length) onFiles(filesFromInput(e.target.files));
          e.target.value = '';
        }}
      />
    </>
  );
}
