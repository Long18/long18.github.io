import { adminText } from '../admin-text';

const inputClass =
  'flex-1 rounded border border-zinc-700 bg-zinc-900 px-3 py-2 text-sm text-zinc-100 focus:border-amber-500 focus:outline-none';

const iconBtn =
  'rounded border border-zinc-700 px-2 py-1 text-xs text-zinc-300 hover:bg-zinc-800 disabled:opacity-40';

type TextArrayInputProps = {
  values: string[];
  onChange: (values: string[]) => void;
  addLabel: string;
  placeholder?: string;
  max?: number;
};

export function TextArrayInput({
  values,
  onChange,
  addLabel,
  placeholder,
  max,
}: TextArrayInputProps) {
  const atMax = max !== undefined && values.length >= max;

  const move = (from: number, to: number) => {
    if (to < 0 || to >= values.length) return;
    const next = [...values];
    const [item] = next.splice(from, 1);
    next.splice(to, 0, item!);
    onChange(next);
  };

  return (
    <div className="space-y-2">
      {values.map((row, index) => (
        <div key={index} className="flex flex-wrap items-center gap-2">
          <input
            className={inputClass}
            value={row}
            placeholder={placeholder}
            onChange={(e) => {
              const next = [...values];
              next[index] = e.target.value;
              onChange(next);
            }}
          />
          <button type="button" className={iconBtn} aria-label={adminText.kit.moveUp} onClick={() => move(index, index - 1)} disabled={index === 0}>
            ↑
          </button>
          <button type="button" className={iconBtn} aria-label={adminText.kit.moveDown} onClick={() => move(index, index + 1)} disabled={index === values.length - 1}>
            ↓
          </button>
          <button
            type="button"
            className={iconBtn}
            aria-label={adminText.kit.removeRow}
            onClick={() => onChange(values.filter((_, i) => i !== index))}
          >
            ✕
          </button>
        </div>
      ))}
      <button
        type="button"
        disabled={atMax}
        onClick={() => onChange([...values, ''])}
        className="rounded border border-dashed border-zinc-600 px-3 py-1.5 text-sm text-zinc-300 hover:border-zinc-500 disabled:opacity-40"
      >
        {addLabel}
      </button>
    </div>
  );
}