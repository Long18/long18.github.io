import type { ProjectBlockRow, ProjectMediaRow } from '../../content/schema';
import type { SlotMediaState } from '../projects/project-form-media-slot';
import { projectsText } from '../projects/projects-text';
import { embedBlockFieldErrors } from './block-form-validation';
import { BlockFormBlockMedia } from './block-form-block-media';

type BlockFormEmbedProps = {
  projectId: string;
  block: ProjectBlockRow;
  media: ProjectMediaRow[];
  onMediaStates: (states: SlotMediaState[]) => void;
  disabled?: boolean;
};

export function BlockFormEmbed({
  projectId,
  block,
  media,
  onMediaStates,
  disabled,
}: BlockFormEmbedProps) {
  const saved = media.find((r) => r.block_id === block.id);
  const errors = embedBlockFieldErrors(saved ?? null);

  return (
    <div className="space-y-3">
      <BlockFormBlockMedia
        projectId={projectId}
        blockId={block.id}
        media={media}
        embedOnly
        onStatesChange={onMediaStates}
        disabled={disabled}
      />
      {errors.length > 0 ? (
        <p className="text-xs text-amber-400">{projectsText.sections.blockErrors.embedFields}</p>
      ) : null}
    </div>
  );
}