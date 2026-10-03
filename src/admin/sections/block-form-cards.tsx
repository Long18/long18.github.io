import type { ProjectBlockRow } from '../../content/schema';
import { adminText } from '../admin-text';
import { Field } from '../kit/field';
import { I18nTextInput } from '../kit/i18n-text-input';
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
    <div className="space-y-3">
      {countError ? <p className="text-xs text-amber-400">{countError}</p> : null}
      {items.map((row, index) => (
        <div key={index} className="space-y-2 rounded border border-zinc-800 p-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs text-zinc-400">
              {projectsText.sections.blockFields.cardRow(index + 1)}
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
      ))}
      <button
        type="button"
        disabled={items.length >= 6}
        className="rounded border border-zinc-700 px-2 py-1 text-xs disabled:opacity-40"
        onClick={() =>
          setItems([...items, { title: { en: '', vi: '' }, text: { en: '', vi: '' } }])
        }
      >
        {projectsText.sections.addCardRow}
      </button>
    </div>
  );
}