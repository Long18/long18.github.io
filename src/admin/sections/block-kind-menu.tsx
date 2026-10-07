import type { ProjectBlockKind } from '../../content/schema';
import { projectsText } from '../projects/projects-text';

const ENABLED: ProjectBlockKind[] = [
  'text',
  'media',
  'gallery',
  'cards',
  'stats',
  'quote',
  'embed',
];

type BlockKindMenuProps = {
  onAdd: (kind: ProjectBlockKind) => void;
};

export function BlockKindMenu({ onAdd }: BlockKindMenuProps) {
  return (
    <div className="add-block">
      <span className="muted">{projectsText.sections.addBlock}</span>
      {ENABLED.map((kind) => (
        <button key={kind} type="button" className="btn btn--sm" onClick={() => onAdd(kind)}>
          {projectsText.sections.blockKinds[kind]}
        </button>
      ))}
    </div>
  );
}
