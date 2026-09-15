import type { ExperienceRow } from '../../content/schema';
import { adminText } from '../admin-text';

import { formatAboutDateRange } from './format-about-dates';
import { aboutText } from './about-text';
import { rowsBySort } from './about-sort';

const iconBtn =
  'rounded border border-zinc-700 px-2 py-1 text-xs text-zinc-300 hover:bg-zinc-800 disabled:opacity-40';

type ExperienceListViewProps = {
  rows: ExperienceRow[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  onNew: () => void;
  onMove: (id: string, direction: 'up' | 'down') => void;
};

export function ExperienceListView({
  rows,
  selectedId,
  onSelect,
  onNew,
  onMove,
}: ExperienceListViewProps) {
  const ordered = rowsBySort(rows);

  return (
    <div className="space-y-3">
      <div className="flex justify-end">
        <button
          type="button"
          onClick={onNew}
          className="rounded border border-zinc-600 px-3 py-1.5 text-sm text-zinc-200 hover:bg-zinc-900"
        >
          {aboutText.newRecord}
        </button>
      </div>
      <div className="overflow-x-auto rounded border border-zinc-800">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-zinc-800 bg-zinc-900/80 text-zinc-400">
            <tr>
              <th className="px-3 py-2 font-medium">{aboutText.company}</th>
              <th className="px-3 py-2 font-medium">{aboutText.role}</th>
              <th className="px-3 py-2 font-medium">{aboutText.dates}</th>
              <th className="px-3 py-2 font-medium">{aboutText.sort}</th>
            </tr>
          </thead>
          <tbody>
            {ordered.length === 0 ? (
              <tr>
                <td colSpan={4} className="px-3 py-6 text-center text-zinc-500">
                  {adminText.kit.nothingMatches}
                </td>
              </tr>
            ) : (
              ordered.map((row, index) => (
                <tr
                  key={row.id}
                  className={`cursor-pointer border-t border-zinc-800/80 hover:bg-zinc-900/60 ${
                    selectedId === row.id ? 'bg-amber-500/10' : ''
                  }`}
                  onClick={() => onSelect(row.id)}
                >
                  <td className="px-3 py-2 text-zinc-200">{row.company}</td>
                  <td className="px-3 py-2 text-zinc-200">{row.role.en}</td>
                  <td className="px-3 py-2 text-zinc-400">
                    {formatAboutDateRange(row.started_on, row.ended_on)}
                  </td>
                  <td className="px-3 py-2">
                    <span className="mr-2 text-zinc-500">{row.sort}</span>
                    <button
                      type="button"
                      className={iconBtn}
                      aria-label={adminText.kit.moveUp}
                      disabled={index === 0}
                      onClick={(e) => {
                        e.stopPropagation();
                        onMove(row.id, 'up');
                      }}
                    >
                      ↑
                    </button>
                    <button
                      type="button"
                      className={iconBtn}
                      aria-label={adminText.kit.moveDown}
                      disabled={index === ordered.length - 1}
                      onClick={(e) => {
                        e.stopPropagation();
                        onMove(row.id, 'down');
                      }}
                    >
                      ↓
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}