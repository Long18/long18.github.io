import { Folder, House, Link2, ShieldCheck, Trash2 } from 'runeicons-react';

import { healthText } from '../health/health-text';
import { shareText } from '../share/share-text';

import { mediaLibraryText as t } from '../media-library-text';
import type { MediaIndex } from './media-index';
import type { MediaDrag } from './use-media-drag';
import type { MediaPlace } from './use-explorer';

type MediaRailProps = {
  index: MediaIndex;
  currentId: string | null;
  place: MediaPlace;
  totalFiles: number;
  trashCount: number;
  drag: MediaDrag;
  onOpen: (folderId: string | null) => void;
  onOpenPlace: (place: Exclude<MediaPlace, null>) => void;
};

/** Places: the whole library, each top-level folder (also drop targets), Health, Shared and the Trash. */
export function MediaRail({ index, currentId, place, totalFiles, trashCount, drag, onOpen, onOpenPlace }: MediaRailProps) {
  const top = [...(index.childFolders.get(null) ?? [])].sort((a, b) => a.name.localeCompare(b.name));
  const here = (id: string | null) => (!place && currentId === id ? 'page' : undefined);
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
          <button type="button" aria-current={place === 'health' ? 'page' : undefined} onClick={() => onOpenPlace('health')}>
            <ShieldCheck size={16} aria-hidden />
            <span>{healthText.place}</span>
          </button>
        </li>
        <li>
          <button type="button" aria-current={place === 'shares' ? 'page' : undefined} onClick={() => onOpenPlace('shares')}>
            <Link2 size={16} aria-hidden />
            <span>{shareText.place}</span>
          </button>
        </li>
        <li>
          <button type="button" aria-current={place === 'trash' ? 'page' : undefined} onClick={() => onOpenPlace('trash')}>
            <Trash2 size={16} aria-hidden />
            <span>{t.trash.place}</span>
            <span className="mlib-rail__count">{trashCount}</span>
          </button>
        </li>
      </ul>
    </nav>
  );
}
