import type { ProjectBlockRow } from '../../content/schema';
import { adminText } from '../admin-text';
import { Field } from '../kit/field';
import { I18nTextInput } from '../kit/i18n-text-input';
import { projectsText } from '../projects/projects-text';
import { MoveButtons } from './move-buttons';

type StatItem = { figure: string; caption: { en: string; vi?: string } };

type BlockFormStatsProps = {
  block: ProjectBlockRow;
  onChange: (block: ProjectBlockRow) => void;
};

function asStats(items: ProjectBlockRow['items']): StatItem[] {
  return items as StatItem[];
}

const inputClass =
  'w-full rounded border border-zinc-700 bg-zinc-900 px-3 py-2 text-sm text-zinc-100';

export function BlockFormStats({ block, onChange }: BlockFormStatsProps) {
  const items = asStats(block.items);
  const countError =
    items.length < 1 || items.length > 3 ? projectsText.sections.blockErrors.statsCount : null;
  const setItems = (next: StatItem[]) => onChange({ ...block, items: next });

  const move = (index: number, delta: -1 | 1) => {
    const to = index + delta;
    if (to < 0 || to >= items.length) return;
    const next = [...items];
    const [row] = next.splice(index, 1);
    next.splice(to, 0, row!);
    setItems(next);
  };

  return (
    <div className="space-y-3">
      {countError ? <p className="text-xs text-amber-400">{countError}</p> : null}
      {items.map((row, index) => (
        <div key={index} className="space-y-2 rounded border border-zinc-800 p-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs text-zinc-400">
              {projectsText.sections.blockFields.statRow(index + 1)}
            </span>
            <div className="flex items-center gap-2">
              <MoveButtons
                onUp={() => move(index, -1)}
                onDown={() => move(index, 1)}
                upDisabled={index === 0}
                downDisabled={index === items.length - 1}
              />
              <button
                type="button"
                className="rounded border border-zinc-700 px-2 py-0.5 text-xs"
                aria-label={adminText.kit.removeRow}
                onClick={() => setItems(items.filter((_, i) => i !== index))}
              >
                ✕
              </button>
            </div>
          </div>
          <Field label={projectsText.sections.blockFields.statFigure}>
            <input
              className={inputClass}
              value={row.figure}
              onChange={(e) => {
                const next = [...items];
                next[index] = { ...row, figure: e.target.value };
                setItems(next);
              }}
            />
          </Field>
          <Field label={projectsText.sections.blockFields.statCaption}>
            <I18nTextInput
              value={row.caption}
              onChange={(caption) => {
                const next = [...items];
                next[index] = { ...row, caption };
                setItems(next);
              }}
              multiline
            />
          </Field>
        </div>
      ))}
      <button
        type="button"
        disabled={items.length >= 3}
        className="rounded border border-zinc-700 px-2 py-1 text-xs disabled:opacity-40"
        onClick={() => setItems([...items, { figure: '', caption: { en: '', vi: '' } }])}
      >
        {projectsText.sections.addStatRow}
      </button>
    </div>
  );
}