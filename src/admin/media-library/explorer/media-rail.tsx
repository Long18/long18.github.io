import { Folder, House, Trash2 } from 'runeicons-react';

import { mediaLibraryText as t } from '../media-library-text';
import type { MediaIndex } from './media-index';
import type { MediaDrag } from './use-media-drag';

type MediaRailProps = {
  index: MediaIndex;
  currentId: string | null;
  inTrash: boolean;
  totalFiles: number;
  trashCount: number;
  drag: MediaDrag;
  onOpen: (folderId: string | null) => void;
  onOpenTrash: () => void;
};

/** Places: the whole library, each top-level folder (also drop targets) and the Trash. */
export function MediaRail({ index, currentId, inTrash, totalFiles, trashCount, drag, onOpen, onOpenTrash }: MediaRailProps) {
  const top = [...(index.childFolders.get(null) ?? [])].sort((a, b) => a.name.localeCompare(b.name));
  const here = (id: string | null) => (!inTrash && currentId === id ? 'page' : undefined);
  return (
    <nav className="mlib-rail card" aria-label={t.railLabel}>
      <ul>
        <li>
          <button type="button" aria-current={here(null)} onClick={() => onOpen(null)} {...drag.target(null)}>
            <House size={16} aria-hidden />
            <span>{t.allFiles}</span>
            <span className="mlib-rail__count">{totalFiles}</span>
          </button>
        </li>
        {top.map((folder) => (
          <li key={folder.id}>
            <button
              type="button"
              aria-current={here(folder.id)}
              onClick={() => onOpen(folder.id)}
              {...drag.target(folder.id)}
            >
              <Folder size={16} aria-hidden />
              <span>{folder.name}</span>
              <span className="mlib-rail__count">{index.stats.get(folder.id)?.items ?? 0}</span>
            </button>
          </li>
        ))}
        <li className="mlib-rail__end">
          <button type="button" aria-current={inTrash ? 'page' : undefined} onClick={onOpenTrash}>
            <Trash2 size={16} aria-hidden />
            <span>{t.trash.place}</span>
            <span className="mlib-rail__count">{trashCount}</span>
          </button>
        </li>
      </ul>
    </nav>
  );
}
