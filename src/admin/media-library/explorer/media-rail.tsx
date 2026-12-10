import { Activity, Clock, Folder, House, Link2, ShieldCheck, Star, Trash2 } from 'runeicons-react';
import type { ReactNode } from 'react';

import { healthText } from '../health/health-text';
import { shareText } from '../share/share-text';
import { toolsText } from '../tools/tools-text';

import { mediaLibraryText as t } from '../media-library-text';
import type { MediaIndex } from './media-index';
import type { MediaDrag } from './use-media-drag';
import type { MediaPlace } from './use-explorer';

type MediaRailProps = {
  index: MediaIndex;
  currentId: string | null;
  place: MediaPlace;
  /** Search results belong to no folder, so none is marked current. */
  searching: boolean;
  trashCount: number;
  drag: MediaDrag;
  onOpen: (folderId: string | null) => void;
  onOpenPlace: (place: Exclude<MediaPlace, null>) => void;
};

type Place = Exclude<MediaPlace, null>;

/** Places: the whole library, Starred, Recent, each top-level folder (also drop targets), then the tools and the Trash. */
export function MediaRail(props: MediaRailProps) {
  const { index, currentId, place, drag, onOpen, onOpenPlace } = props;
  const assets = [...index.childAssets.values()].flat();
  const starredCount = assets.filter((a) => a.starred_at).length + [...index.folders.values()].filter((f) => f.starred_at).length;
  const top = [...(index.childFolders.get(null) ?? [])].sort((a, b) => a.name.localeCompare(b.name));
  const here = (id: string | null) => (!place && !props.searching && currentId === id ? 'page' : undefined);
  const entry = (to: Place, icon: ReactNode, label: string, count?: number, className?: string) => (
    <li className={className}>
      <button type="button" aria-current={place === to ? 'page' : undefined} onClick={() => onOpenPlace(to)}>
        {icon}
        <span>{label}</span>
        {count === undefined ? null : <span className="mlib-rail__count">{count}</span>}
      </button>
    </li>
  );
  return (
    <nav className="mlib-rail card" aria-label={t.railLabel}>
      <ul>
        <li>
          <button type="button" aria-current={here(null)} onClick={() => onOpen(null)} {...drag.target(null)}>
            <House size={16} aria-hidden />
            <span>{t.allFiles}</span>
            <span className="mlib-rail__count">{assets.length}</span>
          </button>
        </li>
        {entry('starred', <Star size={16} aria-hidden />, toolsText.places.starred, starredCount)}
        {entry('recent', <Clock size={16} aria-hidden />, toolsText.places.recent)}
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
        {entry('health', <ShieldCheck size={16} aria-hidden />, healthText.place, undefined, 'mlib-rail__end')}
        {entry('shares', <Link2 size={16} aria-hidden />, shareText.place)}
        {entry('activity', <Activity size={16} aria-hidden />, toolsText.places.activity)}
        {entry('trash', <Trash2 size={16} aria-hidden />, t.trash.place, props.trashCount)}
      </ul>
    </nav>
  );
}
