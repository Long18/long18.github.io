import { X } from 'runeicons-react';

import type { ProjectBlockRow } from '../../content/schema';
import { adminText } from '../admin-text';
import { Field } from '../projects/project-form-field';
import { I18nTextInput } from '../projects/project-form-i18n-input';
import { projectsText } from '../projects/projects-text';
import { MoveButtons } from './move-buttons';

type CardItem = { title: { en: string; vi?: string }; text: { en: string; vi?: string } };

type BlockFormCardsProps = {
  block: ProjectBlockRow;
  onChange: (block: ProjectBlockRow) => void;
};

function asCards(items: ProjectBlockRow['items']): CardItem[] {
  return items as CardItem[];
}

export function BlockFormCards({ block, onChange }: BlockFormCardsProps) {
  const items = asCards(block.items);
  const countError =
    items.length < 2 || items.length > 6 ? projectsText.sections.blockErrors.cardsCount : null;

  const setItems = (next: CardItem[]) => onChange({ ...block, items: next });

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
            <span className="field__hint">{projectsText.sections.blockFields.cardRow(index + 1)}</span>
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
            <Field label={projectsText.sections.blockFields.cardTitle}>
              <I18nTextInput
                value={row.title}
                onChange={(title) => {
                  const next = [...items];
                  next[index] = { ...row, title };
                  setItems(next);
                }}
                required
              />
            </Field>
            <Field label={projectsText.sections.blockFields.cardText}>
              <I18nTextInput
                value={row.text}
                onChange={(text) => {
                  const next = [...items];
                  next[index] = { ...row, text };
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
          disabled={items.length >= 6}
          className="btn btn--sm"
          onClick={() =>
            setItems([...items, { title: { en: '', vi: '' }, text: { en: '', vi: '' } }])
          }
        >
          {projectsText.sections.addCardRow}
        </button>
      </div>
    </div>
  );
}
