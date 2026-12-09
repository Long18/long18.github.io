import { useRef, useState, type DragEvent } from 'react';

import type { MediaSelection } from '../data/media-types';
import type { MediaIndex } from './media-index';
import { canDropInto, selectionOf } from './media-targets';

const TYPE = 'application/x-media-items';

/** Drag items onto folders (rows, rail, path). Alt (Option) while dropping copies instead of moving. */
export function useMediaDrag(
  index: MediaIndex,
  sourceId: string | null,
  onDrop: (selection: MediaSelection, targetId: string | null, copy: boolean) => void,
) {
  const dragged = useRef<MediaSelection | null>(null);
  const [over, setOver] = useState<string | null>(null);
  const keyOf = (id: string | null) => id ?? 'root';

  const source = (ids: () => string[]) => ({
    draggable: true,
    onDragStart: (e: DragEvent) => {
      dragged.current = selectionOf(ids(), index);
      e.dataTransfer.setData(TYPE, '1');
      e.dataTransfer.effectAllowed = 'copyMove';
    },
    onDragEnd: () => {
      dragged.current = null;
      setOver(null);
    },
  });

  const target = (id: string | null) => ({
    'data-drop-target': over === keyOf(id) ? '' : undefined,
    onDragOver: (e: DragEvent) => {
      const selection = dragged.current;
      if (!selection || !e.dataTransfer.types.includes(TYPE)) return;
      if (!canDropInto(index, selection.folderIds, id, sourceId, e.altKey)) return;
      e.preventDefault();
      e.dataTransfer.dropEffect = e.altKey ? 'copy' : 'move';
      if (over !== keyOf(id)) setOver(keyOf(id));
    },
    onDragLeave: (e: DragEvent) => {
      if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setOver((o) => (o === keyOf(id) ? null : o));
    },
    onDrop: (e: DragEvent) => {
      const selection = dragged.current;
      if (!selection) return;
      e.preventDefault();
      e.stopPropagation();
      dragged.current = null;
      setOver(null);
      onDrop(selection, id, e.altKey);
    },
  });

  return { source, target };
}

export type MediaDrag = ReturnType<typeof useMediaDrag>;
