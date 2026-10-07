import type { ProjectBlockRow, ProjectMediaRow } from '../../content/schema';
import { Field } from '../projects/project-form-field';
import type { SlotMediaState } from '../projects/project-form-media-slot';
import { projectsText } from '../projects/projects-text';
import { BlockFormBlockMedia } from './block-form-block-media';

type BlockFormMediaProps = {
  projectId: string;
  block: ProjectBlockRow;
  media: ProjectMediaRow[];
  onChange: (block: ProjectBlockRow) => void;
  onMediaStates: (states: SlotMediaState[]) => void;
  disabled?: boolean;
};

export function BlockFormMedia({
  projectId,
  block,
  media,
  onChange,
  onMediaStates,
  disabled,
}: BlockFormMediaProps) {
  const width = block.width ?? 'full';
  const motion = block.motion ?? 'drift';
  const fields = projectsText.sections.blockFields;

  return (
    <div>
      <div className="row">
        <Field label={fields.mediaWidth}>
          <div className="seg">
            {(
              [
                ['full', fields.widthFull],
                ['narrow', fields.widthNarrow],
              ] as const
            ).map(([value, text]) => (
              <button
                key={value}
                type="button"
                aria-pressed={width === value}
                onClick={() => onChange({ ...block, width: value })}
              >
                {text}
              </button>
            ))}
          </div>
        </Field>
        <Field label={fields.mediaMotion}>
          <div className="seg">
            {(
              [
                ['drift', fields.motionDrift],
                ['none', fields.motionNone],
              ] as const
            ).map(([value, text]) => (
              <button
                key={value}
                type="button"
                aria-pressed={motion === value}
                onClick={() => onChange({ ...block, motion: value })}
              >
                {text}
              </button>
            ))}
          </div>
        </Field>
      </div>
      <BlockFormBlockMedia
        projectId={projectId}
        blockId={block.id}
        media={media}
        onStatesChange={onMediaStates}
        disabled={disabled}
      />
    </div>
  );
}
