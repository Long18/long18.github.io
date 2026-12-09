import type { ReactNode } from 'react';

import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuTrigger,
} from '../../../components/ui/context-menu';
import { mediaLibraryText as t } from '../media-library-text';
import type { MediaRow } from './media-index';

export type MediaItemActions = {
  onOpen: (row: MediaRow) => void;
  onPreview: (row: MediaRow) => void;
  onRename: (row: MediaRow) => void;
};

/** Right-click menu of one item. Later phases add Move, Copy, Download, Share, Star, Tags and Delete. */
export function MediaItemMenu({ row, actions, children }: { row: MediaRow; actions: MediaItemActions; children: ReactNode }) {
  return (
    <ContextMenu>
      <ContextMenuTrigger asChild>{children}</ContextMenuTrigger>
      <ContextMenuContent className="mlib-menu">
        <ContextMenuItem onSelect={() => actions.onOpen(row)}>{t.menu.open}</ContextMenuItem>
        {row.kind === 'asset' ? (
          <ContextMenuItem onSelect={() => actions.onPreview(row)}>{t.menu.preview}</ContextMenuItem>
        ) : null}
        <ContextMenuItem onSelect={() => actions.onRename(row)}>{t.menu.rename}</ContextMenuItem>
      </ContextMenuContent>
    </ContextMenu>
  );
}
