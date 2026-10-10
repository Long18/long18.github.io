import { stageCopy } from '../content/stage-copy';
import type { ContentSnapshot } from '../content/snapshot/snapshot-types';
import { playerData } from '../engine/stages/player/player-data';
import { shippedProjects } from '../engine/stages/shipped/shipped-projects';
import { stageDataStack } from '../engine/stages/stage-data';

/** The numbers the stages count (years, shipped, skills), as plain text with the stage labels. */
export function PlainStats({ snapshot, locale }: { snapshot: ContentSnapshot; locale: 'en' | 'vi' }) {
  const label = (id: 'player' | 'shipped' | 'stack') => stageCopy(snapshot, locale, id)['game-label'];
  return (
    <dl className="stats ink-card">
      <div><dt>{label('player')}</dt><dd>{playerData(snapshot, new Date()).years}</dd></div>
      <div><dt>{label('shipped')}</dt><dd>{shippedProjects(snapshot).length}</dd></div>
      <div><dt>{label('stack')}</dt><dd>{stageDataStack(snapshot).coins.length}</dd></div>
    </dl>
  );
}
