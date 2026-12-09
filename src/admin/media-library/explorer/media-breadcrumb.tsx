import { ArrowUp } from 'runeicons-react';

import type { MediaFolder } from '../data/media-types';
import { mediaLibraryText as t } from '../media-library-text';
import type { MediaDrag } from './use-media-drag';

type MediaBreadcrumbProps = {
  path: MediaFolder[];
  onOpen: (folderId: string | null) => void;
  drag: MediaDrag;
};

export function MediaBreadcrumb({ path, onOpen, drag }: MediaBreadcrumbProps) {
  const parent = path.length > 1 ? path[path.length - 2].id : null;
  return (
    <div className="mlib-crumbs">
      <button
        type="button"
        className="icon-btn"
        aria-label={t.up}
        title={t.up}
        disabled={path.length === 0}
        onClick={() => onOpen(parent)}
      >
        <ArrowUp size={16} />
      </button>
      <nav aria-label={t.breadcrumbLabel}>
        <ol>
          <li>
            <button type="button" aria-current={path.length === 0 ? 'page' : undefined} onClick={() => onOpen(null)} {...drag.target(null)}>
              {t.allFiles}
            </button>
          </li>
          {path.map((folder, i) => (
            <li key={folder.id}>
              <button
                type="button"
                aria-current={i === path.length - 1 ? 'page' : undefined}
                onClick={() => onOpen(folder.id)}
                {...drag.target(folder.id)}
              >
                {folder.name}
              </button>
            </li>
          ))}
        </ol>
      </nav>
    </div>
  );
}
