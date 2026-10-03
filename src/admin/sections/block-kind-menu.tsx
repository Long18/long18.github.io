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
    <div className="flex flex-wrap items-center gap-2">
      <span className="text-xs text-zinc-500">{projectsText.sections.addBlock}</span>
      {ENABLED.map((kind) => (
        <button
          key={kind}
          type="button"
          className="rounded border border-zinc-700 px-2 py-1 text-xs text-zinc-200 hover:bg-zinc-800"
          onClick={() => onAdd(kind)}
        >
          {projectsText.sections.blockKinds[kind]}
        </button>
      ))}
    </div>
  );
}