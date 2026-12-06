import type { ExperienceSnapshot } from '@long18/engine-core/snapshot';

const CONTENT_STAGE: Record<string, string> = {
  '1': 'player',
  '2': 'shipped',
  '3': 'stack',
  '4': 'timeline',
  '5': 'explore',
};

/** Which stage view to show and at what local progress for a store snapshot. */
export function stageFor(
  snapshot: Pick<ExperienceSnapshot, 'phase' | 'stageId' | 'localProgress'>,
): { id: string; t: number } {
  if (snapshot.phase === 'loading' || snapshot.phase === 'gate') return { id: 'press-start', t: 0 };
  return { id: CONTENT_STAGE[snapshot.stageId] ?? 'player', t: snapshot.localProgress };
}
