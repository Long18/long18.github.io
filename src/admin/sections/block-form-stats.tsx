import { X } from 'runeicons-react';

import type { ProjectBlockRow } from '../../content/schema';
import { adminText } from '../admin-text';
import { Field } from '../projects/project-form-field';
import { I18nTextInput } from '../projects/project-form-i18n-input';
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
    <div style={{ display: 'grid', gap: 'var(--space-3)' }}>
      {countError ? <p className="note note--bad">{countError}</p> : null}
      {items.map((row, index) => (
        <div key={index} className="card">
          <div className="card__head">
            <span className="field__hint">{projectsText.sections.blockFields.statRow(index + 1)}</span>
            <div className="adm-actions">
              <MoveButtons
                onUp={() => move(index, -1)}
                onDown={() => move(index, 1)}
                upDisabled={index === 0}
                downDisabled={index === items.length - 1}
              />
              <button
                type="button"
                className="icon-btn"
                aria-label={adminText.kit.removeRow}
                onClick={() => setItems(items.filter((_, i) => i !== index))}
              >
                <X size={16} />
              </button>
            </div>
          </div>
          <div className="card__body">
            <Field label={projectsText.sections.blockFields.statFigure}>
              <input
                className="input"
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
        </div>
      ))}
      <div>
        <button
          type="button"
          disabled={items.length >= 3}
          className="btn btn--sm"
          onClick={() => setItems([...items, { figure: '', caption: { en: '', vi: '' } }])}
        >
          {projectsText.sections.addStatRow}
        </button>
      </div>
    </div>
  );
}
