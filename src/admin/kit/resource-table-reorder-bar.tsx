import { kitText } from './kit-text';

type ResourceTableReorderBarProps = {
  movedCount: number;
  saving?: boolean;
  onSave: () => void;
  onCancel: () => void;
};

export function ResourceTableReorderBar({
  movedCount,
  saving,
  onSave,
  onCancel,
}: ResourceTableReorderBarProps) {
  return (
    <div className="reorder-bar">
      <span>{movedCount > 0 ? kitText.movedCount(movedCount) : kitText.reorderIdle}</span>
      <div className="adm-actions">
        <button className="btn" type="button" onClick={onCancel}>
          {kitText.cancel}
        </button>
        <button
          className="btn btn--primary"
          type="button"
          disabled={saving}
          onClick={onSave}
        >
          {kitText.saveOrder}
        </button>
      </div>
    </div>
  );
}