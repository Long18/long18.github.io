import type { ProjectMediaRow } from '../../content/schema';
import { Field } from '../projects/project-form-field';
import { mediaText } from './media-text';

type ProjectMediaPlayback = NonNullable<ProjectMediaRow['playback']>;

export function MediaFieldPlaybackSeg({
  row,
  disabled,
  onRowChange,
}: {
  row: ProjectMediaRow;
  disabled?: boolean;
  onRowChange: (row: ProjectMediaRow) => void;
}) {
  if (row.kind !== 'video') return null;
  return (
    <Field label={mediaText.playback}>
      <div className="seg" role="group" aria-label={mediaText.playback}>
        {(['loop', 'controls'] as ProjectMediaPlayback[]).map((mode) => (
          <button
            key={mode}
            type="button"
            aria-pressed={row.playback === mode}
            disabled={disabled}
            onClick={() => onRowChange({ ...row, playback: mode })}
          >
            {mode === 'loop' ? mediaText.loopCompact : mediaText.controlsCompact}
          </button>
        ))}
      </div>
    </Field>
  );
}