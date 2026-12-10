import type { ProjectMediaRow } from '../../content/schema';
import { X } from 'runeicons-react';

import { MediaField } from '../media/media-field';
import type { MediaFieldPending } from '../media/media-pending-file';
import { adminText } from '../admin-text';
import { Field } from '../projects/project-form-field';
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
    <div className="card">
      <div className="card__head">
        <span className="field__hint">{projectsText.sections.blockFields.galleryItem(index + 1)}</span>
        <div className="adm-actions">
          <MoveButtons
            onUp={() => onMove(-1)}
            onDown={() => onMove(1)}
            upDisabled={index === 0}
            downDisabled={index === total - 1}
          />
          <button
            type="button"
            className="icon-btn"
            aria-label={adminText.kit.removeRow}
            disabled={total <= 2}
            onClick={onRemove}
          >
            <X size={16} />
          </button>
        </div>
      </div>
      <div className="card__body">
      <MediaField
        row={item.row}
        pending={item.pending}
        disabled={disabled}
        layout="compact"
        onRowChange={onRowChange}
        onPendingChange={onPendingChange}
      />
      <Field label={projectsText.sections.blockFields.gallerySpeed}>
        <select
          className="select"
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
    </div>
  );
}