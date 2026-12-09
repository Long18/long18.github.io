import { useState, type DragEvent } from 'react';

import { entriesFromDrop, filesFromEntries, type PickedFile } from './upload-entries';

const carriesFiles = (e: DragEvent) => e.dataTransfer.types.includes('Files');

/** Drop target for files and folders from the desktop; drags inside the page are left to others. */
export function useUploadDrop(onFiles: (picked: PickedFile[]) => void) {
  const [over, setOver] = useState(false);
  return {
    over,
    handlers: {
      onDragEnter: (e: DragEvent) => {
        if (!carriesFiles(e)) return;
        e.preventDefault();
        setOver(true);
      },
      onDragOver: (e: DragEvent) => {
        if (!carriesFiles(e)) return;
        e.preventDefault();
        e.dataTransfer.dropEffect = 'copy';
      },
      onDragLeave: (e: DragEvent) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setOver(false);
      },
      onDrop: (e: DragEvent) => {
        if (!carriesFiles(e)) return;
        e.preventDefault();
        setOver(false);
        void filesFromEntries(entriesFromDrop(e.dataTransfer.items)).then(onFiles);
      },
    },
  };
}
