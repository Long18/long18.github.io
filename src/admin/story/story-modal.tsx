import type { ReactNode } from 'react';

type StoryModalProps = {
  titleId: string;
  title: string;
  children: ReactNode;
};

/** A centred card over a scrim, for the two "new row" forms. */
export function StoryModal({ titleId, title, children }: StoryModalProps) {
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 50,
        display: 'grid',
        placeItems: 'center',
        padding: 'var(--space-4)',
        background: 'var(--color-scrim)',
      }}
    >
      <div className="card" style={{ width: '100%', maxWidth: 'var(--size-admin-modal)' }}>
        <div className="card__head">
          <h2 id={titleId}>{title}</h2>
        </div>
        <div className="card__body">{children}</div>
      </div>
    </div>
  );
}
