import type { ProjectMediaRow } from '../../content/schema';
import { Field } from '../projects/project-form-field';
import type { MediaFieldPending } from './media-pending-file';
import type { MediaFieldValidation } from './media-field-validation';
import { mediaText } from './media-text';

type ProjectMediaPlayback = NonNullable<ProjectMediaRow['playback']>;

type MediaFieldVideoSectionProps = {
  row: ProjectMediaRow;
  pending: MediaFieldPending;
  validation: MediaFieldValidation;
  posterMsg: string | null;
  onRowChange: (row: ProjectMediaRow) => void;
  onPendingChange: (pending: MediaFieldPending) => void;
  setPosterBytes: (n: number) => void;
};

export function MediaFieldVideoSection({
  row,
  pending,
  validation,
  posterMsg,
  onRowChange,
  onPendingChange,
  setPosterBytes,
}: MediaFieldVideoSectionProps) {
  return (
    <>
      {row.kind === 'video' ? (
        <Field label={mediaText.playback}>
          <div className="adm-actions">
            {(['loop', 'controls'] as ProjectMediaPlayback[]).map((mode) => (
              <label key={mode} className="switch">
                <input
                  type="radio"
                  name={`playback-${row.id}`}
                  checked={row.playback === mode}
                  onChange={() => onRowChange({ ...row, playback: mode })}
                />
                {mode === 'loop' ? mediaText.loop : mediaText.controls}
              </label>
            ))}
          </div>
        </Field>
      ) : null}
      {row.kind === 'video' || row.kind === 'animation' ? (
        <Field label={mediaText.poster}>
          <input
            type="file"
            accept="image/*"
            className="input"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (!f) return;
              setPosterBytes(f.size);
              onPendingChange({
                ...pending,
                file: {
                  file: pending.file?.file ?? f,
                  posterFile: f,
                },
              });
            }}
          />
          {validation.poster === 'error' ? (
            <p className="field__error">{mediaText.posterRequired}</p>
          ) : null}
          {posterMsg ? <p className="field__error">{posterMsg}</p> : null}
        </Field>
      ) : null}
    </>
  );
}