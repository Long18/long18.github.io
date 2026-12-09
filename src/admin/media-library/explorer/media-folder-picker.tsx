import { useState } from 'react';
import { ChevronDown, ChevronRight, Folder, House } from 'runeicons-react';

import { Button } from '../../../components/ui/button';
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '../../../components/ui/dialog';
import type { MediaSelection } from '../data/media-types';
import { mediaLibraryText as m } from '../media-library-text';
import type { MediaIndex } from './media-index';
import { canDropInto, selectionSize } from './media-targets';

const t = m.actions;

type MediaFolderPickerProps = {
  index: MediaIndex;
  mode: 'move' | 'copy';
  selection: MediaSelection;
  sourceId: string | null;
  onPick: (targetId: string | null) => void;
  onCancel: () => void;
};

/** "Move to…" and "Copy to…": a folder tree; folders the items cannot go into are disabled. */
export function MediaFolderPicker({ index, mode, selection, sourceId, onPick, onCancel }: MediaFolderPickerProps) {
  const [chosen, setChosen] = useState<string | null>(sourceId);
  const [open, setOpen] = useState<Set<string>>(() => new Set(pathTo(index, sourceId)));
  const allowed = (id: string | null) => canDropInto(index, selection.folderIds, id, sourceId, mode === 'copy');
  const toggle = (id: string) =>
    setOpen((prev) => {
      const next = new Set(prev);
      if (!next.delete(id)) next.add(id);
      return next;
    });

  const branch = (parentId: string | null) => (
    <ul className="mlib-tree">
      {[...(index.childFolders.get(parentId) ?? [])]
        .sort((a, b) => a.name.localeCompare(b.name))
        .map((folder) => {
          const hasChildren = Boolean(index.childFolders.get(folder.id)?.length);
          const expanded = open.has(folder.id);
          return (
            <li key={folder.id}>
              <div className="mlib-tree__row">
                {hasChildren ? (
                  <button
                    type="button"
                    className="icon-btn"
                    aria-expanded={expanded}
                    aria-label={expanded ? t.collapse(folder.name) : t.expand(folder.name)}
                    onClick={() => toggle(folder.id)}
                  >
                    {expanded ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                  </button>
                ) : (
                  <span className="mlib-tree__gap" />
                )}
                <button
                  type="button"
                  className="mlib-tree__pick"
                  aria-pressed={chosen === folder.id}
                  disabled={!allowed(folder.id)}
                  onClick={() => setChosen(folder.id)}
                >
                  <Folder size={14} aria-hidden /> {folder.name}
                </button>
              </div>
              {expanded ? branch(folder.id) : null}
            </li>
          );
        })}
    </ul>
  );

  return (
    <Dialog open onOpenChange={(next) => !next && onCancel()}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>{t.pickTitle(mode, selectionSize(selection))}</DialogTitle>
        </DialogHeader>
        <div className="mlib-tree-box">
          <button
            type="button"
            className="mlib-tree__pick"
            aria-pressed={chosen === null}
            disabled={!allowed(null)}
            onClick={() => setChosen(null)}
          >
            <House size={14} aria-hidden /> {m.allFiles}
          </button>
          {branch(null)}
        </div>
        <DialogFooter>
          <Button type="button" variant="outline" onClick={onCancel}>
            {t.cancel}
          </Button>
          <Button type="button" disabled={!allowed(chosen)} onClick={() => onPick(chosen)}>
            {t.pickHere(mode)}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

/** Folders to expand so the current one shows. */
function pathTo(index: MediaIndex, id: string | null): string[] {
  const out: string[] = [];
  for (let at = id; at; at = index.folders.get(at)?.parent_id ?? null) out.push(at);
  return out;
}
