import type { ReactNode } from 'react';

import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuSeparator,
  ContextMenuTrigger,
} from '../../../components/ui/context-menu';
import { mediaLibraryText as t } from '../media-library-text';
import { shareText } from '../share/share-text';
import { toolsText } from '../tools/tools-text';
import type { MediaRow } from './media-index';

type RowAction = (row: MediaRow) => void;

export type MediaItemActions = {
  onOpen: RowAction;
  onPreview: RowAction;
  onRename: RowAction;
  onCut: RowAction;
  onCopy: RowAction;
  onShare: RowAction;
  /** Paste the clipboard into a folder row. */
  onPasteInto: RowAction;
  onMoveTo: RowAction;
  onCopyTo: RowAction;
  onTrash: RowAction;
  onStar: RowAction;
  onTags: RowAction;
  onDownload: RowAction;
  onDuplicate: RowAction;
};

type MediaItemMenuProps = { row: MediaRow; actions: MediaItemActions; canPaste: boolean; children: ReactNode };

/** Right-click menu of one item; it acts on the whole selection when the item is part of it. */
export function MediaItemMenu({ row, actions, canPaste, children }: MediaItemMenuProps) {
  return (
    <ContextMenu>
      <ContextMenuTrigger asChild>{children}</ContextMenuTrigger>
      <ContextMenuContent className="mlib-menu">
        <ContextMenuItem onSelect={() => actions.onOpen(row)}>{t.menu.open}</ContextMenuItem>
        {row.kind === 'asset' ? (
          <ContextMenuItem onSelect={() => actions.onPreview(row)}>{t.menu.preview}</ContextMenuItem>
        ) : null}
        <ContextMenuItem onSelect={() => actions.onRename(row)}>{t.menu.rename}</ContextMenuItem>
        <ContextMenuSeparator />
        <ContextMenuItem onSelect={() => actions.onCut(row)}>{t.menu.cut}</ContextMenuItem>
        <ContextMenuItem onSelect={() => actions.onCopy(row)}>{t.menu.copy}</ContextMenuItem>
        {row.kind === 'folder' && canPaste ? (
          <ContextMenuItem onSelect={() => actions.onPasteInto(row)}>{t.menu.pasteInto}</ContextMenuItem>
        ) : null}
        <ContextMenuItem onSelect={() => actions.onMoveTo(row)}>{t.menu.moveTo}</ContextMenuItem>
        <ContextMenuItem onSelect={() => actions.onCopyTo(row)}>{t.menu.copyTo}</ContextMenuItem>
        <ContextMenuItem onSelect={() => actions.onDuplicate(row)}>{toolsText.menu.duplicate}</ContextMenuItem>
        <ContextMenuSeparator />
        <ContextMenuItem onSelect={() => actions.onStar(row)}>
          {row.item.starred_at ? toolsText.menu.unstar : toolsText.menu.star}
        </ContextMenuItem>
        {row.kind === 'asset' ? <ContextMenuItem onSelect={() => actions.onTags(row)}>{toolsText.menu.tags}</ContextMenuItem> : null}
        <ContextMenuItem onSelect={() => actions.onDownload(row)}>{toolsText.menu.download}</ContextMenuItem>
        <ContextMenuItem onSelect={() => actions.onShare(row)}>{shareText.share}</ContextMenuItem>
        <ContextMenuSeparator />
        <ContextMenuItem onSelect={() => actions.onTrash(row)}>{t.menu.trash}</ContextMenuItem>
      </ContextMenuContent>
    </ContextMenu>
  );
}
