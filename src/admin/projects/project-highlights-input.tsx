import type { ProjectRow } from '../../content/schema';
import { I18nTextInput } from '../kit/i18n-text-input';

import { projectsText } from './projects-text';

const iconBtn =
  'rounded border border-zinc-700 px-2 py-1 text-xs text-zinc-300 hover:bg-zinc-800 disabled:opacity-40';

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
    <div className="space-y-4">
      {values.map((row, index) => (
        <div key={index} className="rounded border border-zinc-800 p-3">
          <RowActions
            index={index}
            total={values.length}
            onMove={move}
            onRemove={() => onChange(values.filter((_, i) => i !== index))}
          />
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
          <div className="mt-3">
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
      ))}
      <button
        type="button"
        disabled={atMax}
        onClick={() => onChange([...values, emptyHighlight()])}
        className="rounded border border-dashed border-zinc-600 px-3 py-1.5 text-sm text-zinc-300 disabled:opacity-40"
      >
        {projectsText.addHighlight}
      </button>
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
    <div className="mb-2 flex justify-end gap-1">
      <button type="button" className={iconBtn} disabled={index === 0} onClick={() => onMove(index, index - 1)}>
        ↑
      </button>
      <button type="button" className={iconBtn} disabled={index === total - 1} onClick={() => onMove(index, index + 1)}>
        ↓
      </button>
      <button type="button" className={iconBtn} onClick={onRemove}>
        ✕
      </button>
    </div>
  );
}