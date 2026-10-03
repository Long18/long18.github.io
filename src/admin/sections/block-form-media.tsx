import type { ProjectBlockRow, ProjectMediaRow } from '../../content/schema';
import { Field } from '../kit/field';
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

const selectClass =
  'rounded border border-zinc-700 bg-zinc-900 px-2 py-1 text-sm text-zinc-100';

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

  return (
    <div className="space-y-3">
      <Field label={projectsText.sections.blockFields.mediaWidth}>
        <select
          className={selectClass}
          value={width}
          onChange={(e) =>
            onChange({ ...block, width: e.target.value as typeof width })
          }
        >
          <option value="full">{projectsText.sections.blockFields.widthFull}</option>
          <option value="narrow">{projectsText.sections.blockFields.widthNarrow}</option>
        </select>
      </Field>
      <Field label={projectsText.sections.blockFields.mediaMotion}>
        <select
          className={selectClass}
          value={motion}
          onChange={(e) =>
            onChange({ ...block, motion: e.target.value as typeof motion })
          }
        >
          <option value="drift">{projectsText.sections.blockFields.motionDrift}</option>
          <option value="none">{projectsText.sections.blockFields.motionNone}</option>
        </select>
      </Field>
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