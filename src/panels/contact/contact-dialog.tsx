import { useEffect, useId, useRef, type RefObject } from 'react';
import { X } from 'runeicons-react/icons/X';

import type { ContentSnapshot } from '../../content/snapshot/build-snapshot';
import type { Locale } from '../../i18n';
import { t } from '../../i18n';
import {
  contactDialogTitleId,
  dispatchContactMuffle,
  profileLinkRows,
  trapTabKey,
} from './contact-dialog-helpers';

const linkClass =
  'underline decoration-[var(--hud-line)] underline-offset-4 hover:decoration-[var(--color-accent)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-focus)]';

export type ContactDialogProps = {
  locale: Locale;
  snapshot: ContentSnapshot;
  open: boolean;
  onClose: () => void;
  returnFocusRef: RefObject<HTMLElement | null>;
};

export function ContactDialog({
  locale,
  snapshot,
  open,
  onClose,
  returnFocusRef,
}: ContactDialogProps) {
  const baseId = useId();
  const titleId = contactDialogTitleId(baseId);
  const panelRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const { profile } = snapshot;

  useEffect(() => {
    if (typeof window === 'undefined' || !open) {
      return;
    }
    dispatchContactMuffle(window, true);
    return () => dispatchContactMuffle(window, false);
  }, [open]);

  useEffect(() => {
    if (!open) {
      return;
    }
    closeRef.current?.focus();
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
        return;
      }
      if (panelRef.current) {
        trapTabKey(event, panelRef.current);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  useEffect(() => {
    if (open) {
      return;
    }
    returnFocusRef.current?.focus();
  }, [open, returnFocusRef]);

  if (!open) {
    return null;
  }

  const links = profileLinkRows(snapshot);

  return (
    <div className="pointer-events-auto fixed inset-0 z-50 flex items-center justify-center bg-[color-mix(in_srgb,var(--hud-bg)_40%,transparent)] p-4">
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="w-full max-w-md rounded-2xl border border-[var(--hud-border)] bg-[var(--hud-surface)] p-6 text-[var(--hud-fg)] shadow-[var(--hud-shadow)]"
      >
        <h2
          id={titleId}
          className="font-[family-name:var(--font-display)] text-2xl text-[var(--color-accent)]"
        >
          {t(locale, 'hud.dock.cta')}
        </h2>
        <p className="mt-4">
          <span className="text-[var(--hud-fg-muted)]">
            {t(locale, 'plain.contact.email')}
            {': '}
          </span>
          <a href={`mailto:${profile.email}`} className={linkClass}>
            {profile.email}
          </a>
        </p>
        <ul className="mt-4 space-y-2">
          {links.map((link) => (
            <li key={link.url}>
              <a href={link.url} className={linkClass}>
                {link.label}
              </a>
            </li>
          ))}
        </ul>
        <div className="mt-6 flex justify-end">
          <button
            ref={closeRef}
            type="button"
            className="inline-flex min-h-[var(--hud-control)] items-center gap-2 rounded-full border border-[var(--hud-border)] px-4"
            onClick={onClose}
            aria-label={t(locale, 'hud.contact.close.aria')}
          >
            <X size={20} aria-hidden="true" />
            <span>{t(locale, 'panels.explore.card.close')}</span>
          </button>
        </div>
      </div>
    </div>
  );
}