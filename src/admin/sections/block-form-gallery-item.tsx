import type { ProjectMediaRow } from '../../content/schema';
import { MediaField } from '../media/media-field';
import type { MediaFieldPending } from '../media/media-pending-file';
import { adminText } from '../admin-text';
import { Field } from '../kit/field';
import { projectsText } from '../projects/projects-text';
import { MoveButtons } from './move-buttons';
import { NAMED_GALLERY_SPEEDS } from './block-form-validation';

export type GalleryItemState = {
  key: string;
  row: ProjectMediaRow;
  pending: MediaFieldPending;
};

type BlockFormGalleryItemProps = {
  item: GalleryItemState;
  index: number;
  total: number;
  disabled?: boolean;
  onMove: (delta: -1 | 1) => void;
  onRemove: () => void;
  onRowChange: (row: ProjectMediaRow) => void;
  onPendingChange: (pending: MediaFieldPending) => void;
  onSpeedChange: (speed: ProjectMediaRow['speed']) => void;
};

export function BlockFormGalleryItem({
  item,
  index,
  total,
  disabled,
  onMove,
  onRemove,
  onRowChange,
  onPendingChange,
  onSpeedChange,
}: BlockFormGalleryItemProps) {
  return (
    <div className="space-y-2 rounded border border-zinc-800 p-3">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs text-zinc-400">
          {projectsText.sections.blockFields.galleryItem(index + 1)}
        </span>
        <div className="flex items-center gap-2">
          <MoveButtons
            onUp={() => onMove(-1)}
            onDown={() => onMove(1)}
            upDisabled={index === 0}
            downDisabled={index === total - 1}
          />
          <button
            type="button"
            className="rounded border border-zinc-700 px-2 py-0.5 text-xs"
            aria-label={adminText.kit.removeRow}
            disabled={total <= 2}
            onClick={onRemove}
          >
            ✕
          </button>
        </div>
      </div>
      <MediaField
        row={item.row}
        pending={item.pending}
        disabled={disabled}
        onRowChange={onRowChange}
        onPendingChange={onPendingChange}
      />
      <Field label={projectsText.sections.blockFields.gallerySpeed}>
        <select
          className="rounded border border-zinc-700 bg-zinc-900 px-2 py-1 text-sm text-zinc-100"
          value={item.row.speed}
          onChange={(e) => onSpeedChange(e.target.value as ProjectMediaRow['speed'])}
        >
          <option value="auto">{projectsText.sections.blockFields.speedAuto}</option>
          {NAMED_GALLERY_SPEEDS.map((s) => (
            <option key={s} value={s}>
              {projectsText.sections.blockFields.gallerySpeeds[s]}
            </option>
          ))}
        </select>
      </Field>
    </div>
  );
}