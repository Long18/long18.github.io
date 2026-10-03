import type { ProjectMediaRow, ProjectMediaSlot } from '../../content/schema';

export function findSlotMedia(
  media: ProjectMediaRow[],
  projectId: string,
  slot: ProjectMediaSlot,
): ProjectMediaRow | null {
  return (
    media.find((row) => row.project_id === projectId && row.slot === slot && !row.block_id) ??
    null
  );
}

export function defaultSlotMedia(projectId: string, slot: ProjectMediaSlot): ProjectMediaRow {
  return {
    id: `draft-${slot}`,
    project_id: projectId,
    slot,
    block_id: null,
    kind: 'image',
    path: null,
    url: null,
    poster_path: null,
    playback: null,
    alt: { en: '' },
    caption: null,
    width: null,
    height: null,
    speed: 'auto',
    sort: slot === 'cover' ? 1 : 2,
  };
}