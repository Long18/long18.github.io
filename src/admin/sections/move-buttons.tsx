import { ArrowDown, ArrowUp } from 'runeicons-react';

import { adminText } from '../admin-text';

type MoveButtonsProps = {
  onUp: () => void;
  onDown: () => void;
  upDisabled?: boolean;
  downDisabled?: boolean;
};

export function MoveButtons({ onUp, onDown, upDisabled, downDisabled }: MoveButtonsProps) {
  return (
    <>
      <button
        type="button"
        disabled={upDisabled}
        className="icon-btn"
        aria-label={adminText.kit.moveUp}
        onClick={onUp}
      >
        <ArrowUp size={16} />
      </button>
      <button
        type="button"
        disabled={downDisabled}
        className="icon-btn"
        aria-label={adminText.kit.moveDown}
        onClick={onDown}
      >
        <ArrowDown size={16} />
      </button>
    </>
  );
}
