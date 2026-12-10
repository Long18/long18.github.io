import { useCallback, useMemo, useRef, useState } from 'react';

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
  // MediaField calls onPendingChange then onRowChange in one tick; the ref keeps both reports current.
  const latest = useRef({ key: '', row, pending });
  const current = () => (latest.current.key === syncKey ? latest.current : { key: syncKey, row, pending });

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
          latest.current = { ...current(), row: next };
          setRow(next);
          report(next, latest.current.pending);
        }}
        pending={pending}
        onPendingChange={(next) => {
          latest.current = { ...current(), pending: next };
          setPending(next);
          report(latest.current.row, next);
        }}
        disabled={disabled}
        embedOnly={embedOnly}
        layout={embedOnly ? 'default' : 'compact'}
      />
    </Field>
  );
}