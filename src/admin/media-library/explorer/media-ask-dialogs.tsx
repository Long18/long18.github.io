import type { SupabaseClient } from '@supabase/supabase-js';

import { MediaConflictDialog } from './media-conflict-dialog';
import { MediaFolderPicker } from './media-folder-picker';
import type { MediaIndex } from './media-index';
import { MediaUsedDialog } from './media-used-dialog';
import type { useMediaActions } from './use-media-actions';

type Actions = ReturnType<typeof useMediaActions>;

/** Whichever question an action is waiting on. */
export function MediaAskDialogs({ client, index, actions }: { client: SupabaseClient; index: MediaIndex; actions: Actions }) {
  const ask = actions.ask;
  if (!ask) return null;
  if (ask.kind === 'conflict') return <MediaConflictDialog name={ask.name} onAnswer={ask.answer} />;
  if (ask.kind === 'used') {
    return (
      <MediaUsedDialog
        client={client}
        usage={ask.usage}
        onCancel={actions.dismiss}
        onConfirm={() => void actions.trash(ask.selection, true)}
      />
    );
  }
  return (
    <MediaFolderPicker
      index={index}
      mode={ask.mode}
      selection={ask.selection}
      sourceId={ask.sourceId}
      onCancel={actions.dismiss}
      onPick={(targetId) => {
        actions.dismiss();
        void (ask.mode === 'move' ? actions.move : actions.copy)(ask.selection, targetId);
      }}
    />
  );
}
