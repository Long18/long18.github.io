import type { ReactNode } from 'react';

import { adminText } from '../admin-text';

type RecordDialogProps = {
  open: boolean;
  title: string;
  onClose: () => void;
  children: ReactNode;
};

export function RecordDialog({ open, title, onClose, children }: RecordDialogProps) {
  if (!open) return null;

  return (
    <dialog
      open
      className="fixed inset-0 z-50 m-auto max-h-[90vh] w-[min(42rem,calc(100%-2rem))] overflow-y-auto rounded-lg border border-zinc-700 bg-zinc-900 p-0 text-zinc-100 backdrop:bg-black/60"
    >
      <div className="p-5">
        <div className="mb-4 flex items-center justify-between gap-3">
          <h2 className="text-lg font-medium text-white">{title}</h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded border border-zinc-700 px-2 py-1 text-sm hover:bg-zinc-800"
          >
            {adminText.kit.closeDetail}
          </button>
        </div>
        <div className="space-y-4">{children}</div>
      </div>
    </dialog>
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
    <div className="flex flex-wrap gap-2 border-t border-zinc-800 pt-4">
      <button
        type="button"
        disabled={busy}
        onClick={onSave}
        className="rounded bg-amber-500 px-3 py-1.5 text-sm font-medium text-zinc-950 hover:bg-amber-400 disabled:opacity-60"
      >
        {busy ? adminText.kit.saving : adminText.kit.save}
      </button>
      <button
        type="button"
        disabled={busy}
        onClick={onDiscard}
        className="rounded border border-zinc-700 px-3 py-1.5 text-sm hover:bg-zinc-800 disabled:opacity-60"
      >
        {adminText.kit.discard}
      </button>
      {onDelete ? (
        <button
          type="button"
          disabled={busy || deleteDisabled}
          onClick={onDelete}
          className="ml-auto rounded border border-red-900/80 px-3 py-1.5 text-sm text-red-300 hover:bg-red-950/40 disabled:opacity-40"
        >
          {adminText.kit.delete}
        </button>
      ) : null}
    </div>
  );
}