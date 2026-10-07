import { aboutText } from './about-text';

type AboutFormActionsProps = {
  busy?: boolean;
  onDiscard: () => void;
  onDelete?: () => void;
};

/** Save (submit), Discard, and Delete when the record exists. */
export function AboutFormActions({ busy, onDiscard, onDelete }: AboutFormActionsProps) {
  return (
    <div className="adm-actions" style={{ marginTop: 'var(--space-4)' }}>
      <button className="btn btn--primary" type="submit" disabled={busy}>
        {busy ? aboutText.saving : aboutText.save}
      </button>
      <button className="btn" type="button" disabled={busy} onClick={onDiscard}>
        {aboutText.discard}
      </button>
      {onDelete ? (
        <button
          className="btn btn--danger"
          type="button"
          style={{ marginLeft: 'auto' }}
          disabled={busy}
          onClick={onDelete}
        >
          {aboutText.delete}
        </button>
      ) : null}
    </div>
  );
}
