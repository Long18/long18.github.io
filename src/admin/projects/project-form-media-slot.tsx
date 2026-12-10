import { useCallback, useRef, useState } from 'react';

import type { ProjectMediaRow, ProjectMediaSlot } from '../../content/schema';
import { MediaField } from '../media/media-field';
import { defaultSlotMedia, findSlotMedia } from '../media/media-slot-row';
import type { MediaFieldPending } from '../media/media-pending-file';
import { Field } from './project-form-field';

export type SlotMediaState = {
  row: ProjectMediaRow;
  pending: MediaFieldPending;
  saved: ProjectMediaRow | null;
};

export type ProjectFormMediaSlotProps = {
  projectId: string;
  slot: ProjectMediaSlot;
  media: ProjectMediaRow[];
  label: string;
  onStateChange: (slot: ProjectMediaSlot, state: SlotMediaState) => void;
  disabled?: boolean;
  compact?: boolean;
  /** When set with compact, keep the field label (cover). Hero sits under a card title instead. */
  labelled?: boolean;
};

function syncKey(saved: ProjectMediaRow | null, projectId: string, slot: ProjectMediaSlot): string {
  return saved ? `${saved.id}:${saved.path}:${saved.url}` : `${projectId}:${slot}:empty`;
}

export function ProjectFormMediaSlot({
  projectId,
  slot,
  media,
  label,
  onStateChange,
  disabled,
  compact,
  labelled,
}: ProjectFormMediaSlotProps) {
  const saved = findSlotMedia(media, projectId, slot);
  const key = syncKey(saved, projectId, slot);
  const [boundKey, setBoundKey] = useState('');
  const [row, setRow] = useState<ProjectMediaRow>(() => saved ?? defaultSlotMedia(projectId, slot));
  const [pending, setPending] = useState<MediaFieldPending>({});
  // MediaField calls onPendingChange then onRowChange in one tick; refs keep both reports current.
  const latest = useRef({ key: '', row, pending });
  const current = () => (latest.current.key === key ? latest.current : { key, row, pending });

  if (key !== boundKey) {
    setBoundKey(key);
    setRow(saved ?? defaultSlotMedia(projectId, slot));
    setPending({});
  }

  const report = useCallback(
    (nextRow: ProjectMediaRow, nextPending: MediaFieldPending) => {
      onStateChange(slot, { row: nextRow, pending: nextPending, saved });
    },
    [onStateChange, saved, slot],
  );

  const onRowChange = (nextRow: ProjectMediaRow) => {
    latest.current = { ...current(), row: nextRow };
    setRow(nextRow);
    report(nextRow, latest.current.pending);
  };

  const onPendingChange = (nextPending: MediaFieldPending) => {
    latest.current = { ...current(), pending: nextPending };
    setPending(nextPending);
    report(latest.current.row, nextPending);
  };

  const field = (
    <MediaField
      row={row}
      onRowChange={onRowChange}
      pending={pending}
      onPendingChange={onPendingChange}
      disabled={disabled}
      layout={compact ? 'compact' : 'default'}
    />
  );
  const showLabel = labelled ?? !compact;
  return showLabel ? <Field label={label}>{field}</Field> : field;
}