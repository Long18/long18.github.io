import type { SupabaseClient } from '@supabase/supabase-js';
import { Folder } from 'runeicons-react';

import type { MediaAsset, MediaFolder } from '../data/media-types';
import { formatBytes } from '../explorer/media-format';
import { assetRow, type MediaIndex } from '../explorer/media-index';
import { MediaThumb } from '../explorer/media-thumb';
import { mediaLibraryText as m } from '../media-library-text';

type PickerGridProps = {
  client: SupabaseClient;
  index: MediaIndex;
  folders: MediaFolder[];
  assets: MediaAsset[];
  selected: readonly string[];
  onOpenFolder: (id: string) => void;
  onToggle: (asset: MediaAsset) => void;
  /** Double-click: choose this one file now (single choice only). */
  onChoose?: (asset: MediaAsset) => void;
};

export function PickerGrid({ client, index, folders, assets, selected, onOpenFolder, onToggle, onChoose }: PickerGridProps) {
  if (!folders.length && !assets.length) return <p className="muted mlib-pick__none">{m.picker.nothing}</p>;
  return (
    <ul className="mlib-grid mlib-pick__grid">
      {folders.map((folder) => (
        <li key={folder.id}>
          <button type="button" className="mlib-tile mlib-pick__tile" onClick={() => onOpenFolder(folder.id)}>
            <span className="mlib-tile__pic">
              <Folder size={32} aria-hidden />
            </span>
            <span className="mlib-tile__name">{folder.name}</span>
            <span className="mlib-tile__meta muted">{m.folderItems(index.stats.get(folder.id)?.items ?? 0)}</span>
          </button>
        </li>
      ))}
      {assets.map((asset) => (
        <li key={asset.id}>
          <button
            type="button"
            className="mlib-tile mlib-pick__tile"
            aria-pressed={selected.includes(asset.id)}
            onClick={() => onToggle(asset)}
            onDoubleClick={() => onChoose?.(asset)}
          >
            <span className="mlib-tile__pic">
              <MediaThumb client={client} row={assetRow(index, asset)} size={32} />
            </span>
            <span className="mlib-tile__name">{asset.name}</span>
            <span className="mlib-tile__meta muted">
              {formatBytes(asset.size_bytes ?? 0)}
              {asset.width && asset.height ? ` · ${asset.width}×${asset.height}` : ''}
            </span>
          </button>
        </li>
      ))}
    </ul>
  );
}
