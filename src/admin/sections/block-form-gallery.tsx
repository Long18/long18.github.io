import { useMemo, useState } from 'react';

import type { ProjectBlockRow, ProjectMediaRow } from '../../content/schema';
import { blockMediaRows, defaultBlockMediaRow } from '../media/block-media-row';
import type { MediaFieldPending } from '../media/media-pending-file';
import { Field } from '../kit/field';
import type { SlotMediaState } from '../projects/project-form-media-slot';
import { projectsText } from '../projects/projects-text';
import {
  galleryArrangementsForCount,
  reconcileGalleryArrangement,
} from './gallery-arrangement';
import { galleryBlockFieldErrors } from './block-form-validation';
import { BlockFormGalleryItem, type GalleryItemState } from './block-form-gallery-item';

type BlockFormGalleryProps = {
  projectId: string;
  block: ProjectBlockRow;
  media: ProjectMediaRow[];
  onChange: (block: ProjectBlockRow) => void;
  onConvertToMedia: () => void;
  onMediaStates: (states: SlotMediaState[]) => void;
  disabled?: boolean;
};

type ItemState = GalleryItemState & { saved: ProjectMediaRow | null };

export function BlockFormGallery({
  projectId,
  block,
  media,
  onChange,
  onConvertToMedia,
  onMediaStates,
  disabled,
}: BlockFormGalleryProps) {
  const savedRows = useMemo(
    () => blockMediaRows(media, projectId, block.id),
    [block.id, media, projectId],
  );
  const syncKey = savedRows.map((r) => r.id).join('|') || 'new';

  const [boundKey, setBoundKey] = useState('');
  const [items, setItems] = useState<ItemState[]>([]);
  const [switchNote, setSwitchNote] = useState<string | null>(null);

  if (syncKey !== boundKey) {
    const initial =
      savedRows.length >= 2
        ? savedRows.map((row) => ({
            key: row.id,
            row,
            pending: {} as MediaFieldPending,
            saved: row,
          }))
        : [1, 2].map((sort) => ({
            key: `draft-${sort}`,
            row: defaultBlockMediaRow(projectId, block.id, sort),
            pending: {},
            saved: null,
          }));
    setBoundKey(syncKey);
    setItems(initial);
    setSwitchNote(null);
  }

  const report = (next: ItemState[]) => {
    setItems(next);
    onMediaStates(next.map(({ row, pending, saved }) => ({ row, pending, saved })));
  };

  const count = items.length;
  const { offered } = galleryArrangementsForCount(count);
  const arrangement = block.arrangement ?? offered[0] ?? 'collage';
  const motion = block.motion ?? 'drift';

  const patchCount = (nextItems: ItemState[]) => {
    const { arrangement: nextArr, switched } = reconcileGalleryArrangement(
      nextItems.length,
      block.arrangement,
    );
    if (switched) {
      setSwitchNote(projectsText.sections.galleryArrangementSwitched);
      onChange({ ...block, arrangement: nextArr });
    } else if (!block.arrangement) {
      onChange({ ...block, arrangement: nextArr });
    }
    report(nextItems);
  };

  const move = (index: number, delta: -1 | 1) => {
    const to = index + delta;
    if (to < 0 || to >= items.length) return;
    const next = [...items];
    const [row] = next.splice(index, 1);
    next.splice(to, 0, row!);
    const sorted = next.map((item, sort) => ({ ...item, row: { ...item.row, sort: sort + 1 } }));
    patchCount(sorted);
  };

  const errors = galleryBlockFieldErrors(block, items.map((i) => i.row));

  if (count === 1) {
    return (
      <div className="space-y-2">
        <p className="text-sm text-zinc-400">{projectsText.sections.gallerySingleItem}</p>
        <button
          type="button"
          className="rounded border border-zinc-700 px-2 py-1 text-xs"
          onClick={onConvertToMedia}
        >
          {projectsText.sections.galleryConvertToMedia}
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {switchNote ? <p className="text-xs text-amber-300">{switchNote}</p> : null}
      <Field label={projectsText.sections.blockFields.galleryArrangement}>
        <select
          className="rounded border border-zinc-700 bg-zinc-900 px-2 py-1 text-sm text-zinc-100"
          value={arrangement}
          onChange={(e) =>
            onChange({
              ...block,
              arrangement: e.target.value as NonNullable<ProjectBlockRow['arrangement']>,
            })
          }
        >
          {offered.map((a) => (
            <option key={a} value={a}>
              {projectsText.sections.galleryArrangements[a]}
            </option>
          ))}
        </select>
      </Field>
      <Field label={projectsText.sections.blockFields.galleryMotion}>
        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={motion === 'drift'}
            onChange={(e) => onChange({ ...block, motion: e.target.checked ? 'drift' : 'none' })}
          />
          {projectsText.sections.blockFields.galleryMotionOn}
        </label>
      </Field>
      {items.map((item, index) => (
        <BlockFormGalleryItem
          key={item.key}
          item={item}
          index={index}
          total={items.length}
          disabled={disabled}
          onMove={(delta) => move(index, delta)}
          onRemove={() => patchCount(items.filter((_, i) => i !== index))}
          onRowChange={(row) => {
            report(items.map((it, i) => (i === index ? { ...it, row } : it)));
          }}
          onPendingChange={(pending) => {
            report(items.map((it, i) => (i === index ? { ...it, pending } : it)));
          }}
          onSpeedChange={(speed) => {
            report(items.map((it, i) => (i === index ? { ...it, row: { ...it.row, speed } } : it)));
          }}
        />
      ))}
      <button
        type="button"
        className="rounded border border-zinc-700 px-2 py-1 text-xs"
        onClick={() =>
          patchCount([
            ...items,
            {
              key: `draft-${items.length + 1}`,
              row: defaultBlockMediaRow(projectId, block.id, items.length + 1),
              pending: {},
              saved: null,
            },
          ])
        }
      >
        {projectsText.sections.addGalleryItem}
      </button>
      {errors.length > 0 ? (
        <p className="text-xs text-amber-400">{projectsText.sections.blockErrors.galleryFields}</p>
      ) : null}
    </div>
  );
}