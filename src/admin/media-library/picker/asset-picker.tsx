import { useState } from 'react';
import { ArrowUp } from 'runeicons-react';

import { Button } from '../../../components/ui/button';
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '../../../components/ui/dialog';
import { libraryFile, type LibraryFile } from '../data/library-upload';
import type { MediaAsset } from '../data/media-types';
import { useMediaLibrary } from '../data/use-media-library';
import { folderPath } from '../explorer/media-index';
import { mediaLibraryText as m } from '../media-library-text';
import { pickerAssets, type PickerAccept, type PickerType } from './picker-assets';
import { PickerGrid } from './picker-grid';
import { PickerUploadTab } from './picker-upload-tab';

const t = m.picker;
type Tab = 'library' | 'recent' | 'upload';

export type AssetPickerProps = {
  accept: PickerAccept;
  multiple?: boolean;
  /** Opens with this type filter (Video URL uses `video`). */
  initialType?: PickerType;
  /** Where Upload puts new files, e.g. ['Projects', slug]. */
  uploadDirs: () => Promise<string[]>;
  onPick: (files: LibraryFile[]) => void;
  onCancel: () => void;
};

/** Choose files already in the Media Library, or upload new ones into the field's folder. */
export function AssetPicker({
  accept,
  multiple = false,
  initialType = 'all',
  uploadDirs,
  onPick,
  onCancel,
}: AssetPickerProps) {
  const { client, index, refresh } = useMediaLibrary();
  const [tab, setTab] = useState<Tab>('library');
  const [folderId, setFolderId] = useState<string | null>(null);
  const [query, setQuery] = useState('');
  const [type, setType] = useState<PickerType>(accept === 'image' ? 'image' : initialType);
  const [chosen, setChosen] = useState<LibraryFile[]>([]);

  const toggle = (file: LibraryFile) =>
    setChosen((list) =>
      list.some((f) => f.id === file.id)
        ? list.filter((f) => f.id !== file.id)
        : multiple
          ? [...list, file]
          : [file],
    );
  const fromAsset = (asset: MediaAsset) => (client ? libraryFile(client, asset) : null);
  const assets = index ? pickerAssets(index, { folderId, query, type, accept, recent: tab === 'recent' }) : [];
  const folders = index && tab === 'library' && !query.trim() ? (index.childFolders.get(folderId) ?? []) : [];
  const path = index ? folderPath(index, folderId) : [];

  return (
    <Dialog open onOpenChange={(open) => !open && onCancel()}>
      <DialogContent className="mlib-pick">
        <DialogHeader>
          <DialogTitle>{t.title(multiple)}</DialogTitle>
        </DialogHeader>
        {/* The dialog renders outside the admin tree: this wrapper brings the admin controls' styles in. */}
        <div className="admin-root mlib-pick__root">
        <div className="mlib-pick__bar">
          <div className="seg" role="group" aria-label={t.tabsLabel}>
            {(['library', 'recent', 'upload'] as const).map((id) => (
              <button key={id} type="button" aria-pressed={tab === id} onClick={() => setTab(id)}>
                {t.tabs[id]}
              </button>
            ))}
          </div>
          {tab !== 'upload' ? (
            <div className="seg" role="group" aria-label={t.typesLabel}>
              {(accept === 'image' ? (['image'] as const) : (['all', 'image', 'video'] as const)).map((id) => (
                <button key={id} type="button" aria-pressed={type === id || accept === 'image'} onClick={() => setType(id)}>
                  {t.types[id]}
                </button>
              ))}
            </div>
          ) : null}
        </div>
        {tab === 'library' ? (
          <div className="mlib-pick__bar">
            <button
              type="button"
              className="icon-btn"
              aria-label={m.up}
              disabled={!folderId || Boolean(query.trim())}
              onClick={() => setFolderId(path.at(-2)?.id ?? null)}
            >
              <ArrowUp size={16} />
            </button>
            <span className="mlib-pick__path">{[m.allFiles, ...path.map((f) => f.name)].join(' / ')}</span>
            <input
              className="input mlib-pick__search"
              type="search"
              aria-label={t.search}
              placeholder={t.search}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
        ) : null}
        <div className="mlib-pick__body">
          {tab === 'upload' && client ? (
            <PickerUploadTab
              client={client}
              dirs={uploadDirs}
              onUploaded={(file) => {
                toggle(file);
                refresh();
              }}
            />
          ) : index && client ? (
            <PickerGrid
              client={client}
              index={index}
              folders={folders}
              assets={assets}
              selected={chosen.map((f) => f.id)}
              onOpenFolder={setFolderId}
              onToggle={(asset) => {
                const file = fromAsset(asset);
                if (file) toggle(file);
              }}
              onChoose={
                multiple
                  ? undefined
                  : (asset) => {
                      const file = fromAsset(asset);
                      if (file) onPick([file]);
                    }
              }
            />
          ) : (
            <p className="muted">{m.loading}</p>
          )}
        </div>
        </div>
        <DialogFooter>
          {chosen.length ? <span className="muted mlib-pick__count">{t.selected(chosen.length)}</span> : null}
          <Button type="button" variant="outline" onClick={onCancel}>
            {t.cancel}
          </Button>
          <Button type="button" disabled={!chosen.length} onClick={() => onPick(chosen)}>
            {t.choose(chosen.length)}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
