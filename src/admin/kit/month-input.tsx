import { adminText } from '../admin-text';
import { monthToDateColumn } from './month-value';

const inputClass =
  'w-full rounded border border-zinc-700 bg-zinc-900 px-3 py-2 text-sm text-zinc-100 focus:border-amber-500 focus:outline-none';

type MonthInputProps = {
  value: string;
  onChange: (month: string) => void;
  onDateColumnChange?: (date: string | null) => void;
  id?: string;
  allowPresent?: boolean;
};

export function MonthInput({
  value,
  onChange,
  onDateColumnChange,
  id,
  allowPresent = false,
}: MonthInputProps) {
  const showPresent = allowPresent && !value.trim();

  const handleChange = (raw: string) => {
    onChange(raw);
    onDateColumnChange?.(monthToDateColumn(raw));
  };

  return (
    <div className="space-y-1">
      <input
        id={id}
        type="month"
        className={inputClass}
        value={value}
        onChange={(e) => handleChange(e.target.value)}
      />
      {showPresent ? (
        <p className="text-xs text-zinc-500">{adminText.kit.presentEndDate}</p>
      ) : null}
    </div>
  );
}