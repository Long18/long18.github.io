import { useCallback, useMemo, useState } from 'react';

import type { ProjectMediaRow } from '../../content/schema';
import { MediaField } from '../media/media-field';
import { blockMediaRows, defaultBlockMediaRow } from '../media/block-media-row';
import type { MediaFieldPending } from '../media/media-pending-file';
import type { SlotMediaState } from '../projects/project-form-media-slot';
import { Field } from '../projects/project-form-field';

type BlockFormBlockMediaProps = {
  projectId: string;
  blockId: string;
  media: ProjectMediaRow[];
  embedOnly?: boolean;
  onStatesChange: (states: SlotMediaState[]) => void;
  disabled?: boolean;
};

function pendingState(
  row: ProjectMediaRow,
  saved: ProjectMediaRow | null,
  pending: MediaFieldPending,
): SlotMediaState {
  return { row, pending, saved };
}

export function BlockFormBlockMedia({
  projectId,
  blockId,
  media,
  embedOnly,
  onStatesChange,
  disabled,
}: BlockFormBlockMediaProps) {
  const savedRows = useMemo(
    () => blockMediaRows(media, projectId, blockId),
    [blockId, media, projectId],
  );
  const syncKey = savedRows.map((r) => `${r.id}:${r.path}:${r.url}`).join('|') || 'empty';

  const [boundKey, setBoundKey] = useState('');
  const [row, setRow] = useState<ProjectMediaRow>(() =>
    savedRows[0] ?? defaultBlockMediaRow(projectId, blockId, 1),
  );
  const [pending, setPending] = useState<MediaFieldPending>({});

  if (syncKey !== boundKey) {
    setBoundKey(syncKey);
    const next = savedRows[0] ?? defaultBlockMediaRow(projectId, blockId, 1);
    setRow(embedOnly ? { ...next, kind: 'embed' } : next);
    setPending({});
  }

  const report = useCallback(
    (nextRow: ProjectMediaRow, nextPending: MediaFieldPending) => {
      const saved = savedRows.find((r) => r.id === nextRow.id) ?? savedRows[0] ?? null;
      onStatesChange([pendingState(nextRow, saved, nextPending)]);
    },
    [onStatesChange, savedRows],
  );

  return (
    <Field label="">
      <MediaField
        row={embedOnly ? { ...row, kind: 'embed' } : row}
        onRowChange={(next) => {
          setRow(next);
          report(next, pending);
        }}
        pending={pending}
        onPendingChange={(next) => {
          setPending(next);
          report(row, next);
        }}
        disabled={disabled}
        embedOnly={embedOnly}
      />
    </Field>
  );
}