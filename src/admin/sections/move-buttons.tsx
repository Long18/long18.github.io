import { adminText } from '../admin-text';

type MoveButtonsProps = {
  onUp: () => void;
  onDown: () => void;
  upDisabled?: boolean;
  downDisabled?: boolean;
};

export function MoveButtons({ onUp, onDown, upDisabled, downDisabled }: MoveButtonsProps) {
  return (
    <div className="flex gap-1">
      <button
        type="button"
        disabled={upDisabled}
        className="rounded border border-zinc-700 px-2 py-0.5 text-xs disabled:opacity-40"
        aria-label={adminText.kit.moveUp}
        onClick={onUp}
      >
        ↑
      </button>
      <button
        type="button"
        disabled={downDisabled}
        className="rounded border border-zinc-700 px-2 py-0.5 text-xs disabled:opacity-40"
        aria-label={adminText.kit.moveDown}
        onClick={onDown}
      >
        ↓
      </button>
    </div>
  );
}