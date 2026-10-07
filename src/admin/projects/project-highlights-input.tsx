import { ArrowDown, ArrowUp, X } from 'runeicons-react';

import type { ProjectRow } from '../../content/schema';
import { adminText } from '../admin-text';

import { I18nTextInput } from './project-form-i18n-input';
import { projectsText } from './projects-text';

type HighlightRow = ProjectRow['highlights'][number];

type ProjectHighlightsInputProps = {
  values: HighlightRow[];
  onChange: (values: HighlightRow[]) => void;
};

const emptyHighlight = (): HighlightRow => ({
  title: { en: '' },
  text: { en: '' },
});

export function ProjectHighlightsInput({ values, onChange }: ProjectHighlightsInputProps) {
  const atMax = values.length >= 4;

  const move = (from: number, to: number) => {
    if (to < 0 || to >= values.length) return;
    const next = [...values];
    const [item] = next.splice(from, 1);
    next.splice(to, 0, item!);
    onChange(next);
  };

  return (
    <div style={{ display: 'grid', gap: 'var(--space-2)' }}>
      {values.map((row, index) => (
        <div key={index} className="block">
          <div className="block__head">
            <span className="block__sum">{row.title.en || `${projectsText.fields.highlights} ${index + 1}`}</span>
            <RowActions
              index={index}
              total={values.length}
              onMove={move}
              onRemove={() => onChange(values.filter((_, i) => i !== index))}
            />
          </div>
          <div className="block__body">
            <I18nTextInput
              value={row.title}
              onChange={(title) => {
                const next = [...values];
                next[index] = { ...row, title };
                onChange(next);
              }}
              required
              enId={`hl-${index}-title-en`}
              viId={`hl-${index}-title-vi`}
              enLabel={`${projectsText.fields.highlights} title (EN)`}
              viLabel={`${projectsText.fields.highlights} title (VI)`}
            />
            <div style={{ marginTop: 'var(--space-3)' }}>
              <I18nTextInput
                value={row.text}
                onChange={(text) => {
                  const next = [...values];
                  next[index] = { ...row, text };
                  onChange(next);
                }}
                multiline
                enId={`hl-${index}-text-en`}
                viId={`hl-${index}-text-vi`}
                enLabel="Text (EN)"
                viLabel="Text (VI)"
              />
            </div>
          </div>
        </div>
      ))}
      <div>
        <button
          type="button"
          disabled={atMax}
          onClick={() => onChange([...values, emptyHighlight()])}
          className="btn btn--sm"
        >
          {projectsText.addHighlight}
        </button>
      </div>
    </div>
  );
}

function RowActions({
  index,
  total,
  onMove,
  onRemove,
}: {
  index: number;
  total: number;
  onMove: (from: number, to: number) => void;
  onRemove: () => void;
}) {
  return (
    <>
      <button
        type="button"
        className="icon-btn"
        aria-label={adminText.kit.moveUp}
        disabled={index === 0}
        onClick={() => onMove(index, index - 1)}
      >
        <ArrowUp size={16} />
      </button>
      <button
        type="button"
        className="icon-btn"
        aria-label={adminText.kit.moveDown}
        disabled={index === total - 1}
        onClick={() => onMove(index, index + 1)}
      >
        <ArrowDown size={16} />
      </button>
      <button type="button" className="icon-btn" aria-label={adminText.kit.removeRow} onClick={onRemove}>
        <X size={16} />
      </button>
    </>
  );
}
