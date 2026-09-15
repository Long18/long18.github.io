import type { CategoryRow, ProjectRow } from '../../content/schema';

import { categoryLabel } from './projects-helpers';
import { projectsText } from './projects-text';

type ProjectsReorderViewProps = {
  rows: ProjectRow[];
  categories: CategoryRow[];
  order: string[];
  movedCount: number;
  saving: boolean;
  onMove: (id: string, delta: -1 | 1) => void;
  onCancel: () => void;
  onSave: () => void;
};

export function ProjectsReorderView({
  rows,
  categories,
  order,
  movedCount,
  saving,
  onMove,
  onCancel,
  onSave,
}: ProjectsReorderViewProps) {
  const byId = new Map(rows.map((r) => [r.id, r]));

  return (
    <div className="space-y-4">
      <p className="text-sm text-zinc-400">{projectsText.movedCount(movedCount)}</p>
      <div className="overflow-x-auto rounded border border-zinc-800">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-zinc-800 bg-zinc-900/80 text-zinc-400">
            <tr>
              <th className="px-3 py-2">{projectsText.columns.sort}</th>
              <th className="px-3 py-2">{projectsText.columns.title}</th>
              <th className="px-3 py-2">{projectsText.columns.category}</th>
              <th className="px-3 py-2 w-24" />
            </tr>
          </thead>
          <tbody>
            {order.map((id, index) => {
              const row = byId.get(id);
              if (!row) return null;
              return (
                <tr key={id} className="border-t border-zinc-800/80">
                  <td className="px-3 py-2 text-zinc-200">{index + 1}</td>
                  <td className="px-3 py-2 text-zinc-200">{row.title}</td>
                  <td className="px-3 py-2 text-zinc-400">
                    {categoryLabel(categories, row.category_id)}
                  </td>
                  <td className="px-3 py-2">
                    <div className="flex gap-1">
                      <button
                        type="button"
                        disabled={index === 0}
                        className="rounded border border-zinc-700 px-2 py-0.5 disabled:opacity-40"
                        onClick={() => onMove(id, -1)}
                      >
                        ↑
                      </button>
                      <button
                        type="button"
                        disabled={index === order.length - 1}
                        className="rounded border border-zinc-700 px-2 py-0.5 disabled:opacity-40"
                        onClick={() => onMove(id, 1)}
                      >
                        ↓
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={onSave}
          disabled={saving || movedCount === 0}
          className="rounded bg-amber-500 px-3 py-1.5 text-sm font-medium text-zinc-950 disabled:opacity-50"
        >
          {projectsText.saveOrder}
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="rounded border border-zinc-700 px-3 py-1.5 text-sm text-zinc-200"
        >
          {projectsText.cancel}
        </button>
      </div>
    </div>
  );
}