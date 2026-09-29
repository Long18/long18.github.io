import type { ReactNode } from 'react';

import { Button } from '../../components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '../../components/ui/dialog';

import { adminText } from '../admin-text';

type RecordDialogProps = {
  open: boolean;
  title: string;
  onClose: () => void;
  children: ReactNode;
};

export function RecordDialog({ open, title, onClose, children }: RecordDialogProps) {
  return (
    <Dialog open={open} onOpenChange={(next) => !next && onClose()}>
      <DialogContent className="max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
        </DialogHeader>
        <div className="space-y-4">{children}</div>
      </DialogContent>
    </Dialog>
  );
}

export function RecordFormToolbar({
  onSave,
  onDiscard,
  onDelete,
  deleteDisabled,
  busy,
}: {
  onSave: () => void;
  onDiscard: () => void;
  onDelete?: () => void;
  deleteDisabled?: boolean;
  busy?: boolean;
}) {
  return (
    <div className="flex flex-wrap gap-2 border-t border-border pt-4">
      <Button type="button" disabled={busy} onClick={onSave}>
        {busy ? adminText.kit.saving : adminText.kit.save}
      </Button>
      <Button type="button" variant="outline" disabled={busy} onClick={onDiscard}>
        {adminText.kit.discard}
      </Button>
      {onDelete ? (
        <Button
          type="button"
          variant="destructive"
          className="ml-auto"
          disabled={busy || deleteDisabled}
          onClick={onDelete}
        >
          {adminText.kit.delete}
        </Button>
      ) : null}
    </div>
  );
}