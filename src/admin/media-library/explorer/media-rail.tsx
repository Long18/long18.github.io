import { Folder, House } from 'runeicons-react';

import { mediaLibraryText as t } from '../media-library-text';
import type { MediaIndex } from './media-index';

type MediaRailProps = {
  index: MediaIndex;
  currentId: string | null;
  totalFiles: number;
  onOpen: (folderId: string | null) => void;
};

/** Places: the whole library and each top-level folder, with how many files they hold. */
export function MediaRail({ index, currentId, totalFiles, onOpen }: MediaRailProps) {
  const top = [...(index.childFolders.get(null) ?? [])].sort((a, b) => a.name.localeCompare(b.name));
  return (
    <nav className="mlib-rail card" aria-label={t.railLabel}>
      <ul>
        <li>
          <button type="button" aria-current={currentId === null ? 'page' : undefined} onClick={() => onOpen(null)}>
            <House size={16} aria-hidden />
            <span>{t.allFiles}</span>
            <span className="mlib-rail__count">{totalFiles}</span>
          </button>
        </li>
        {top.map((folder) => (
          <li key={folder.id}>
            <button
              type="button"
              aria-current={currentId === folder.id ? 'page' : undefined}
              onClick={() => onOpen(folder.id)}
            >
              <Folder size={16} aria-hidden />
              <span>{folder.name}</span>
              <span className="mlib-rail__count">{index.stats.get(folder.id)?.items ?? 0}</span>
            </button>
          </li>
        ))}
      </ul>
    </nav>
  );
}
