import { useEffect, useId, useRef, useState, type RefObject } from 'react';

import {
  CONSENT_CATEGORIES,
  type ConsentCategory,
  type ConsentChoices,
  readConsent,
} from '../../analytics/consent-store';
import type { I18nKey, Locale } from '../../i18n';
import { t } from '../../i18n';
import type { SceneTone } from '../../engine/core/engine/snapshot';
import { trapTabKey } from '../contact/contact-dialog-helpers';
import { shouldCloseCustomizeOnEscape } from './consent-keyboard-helpers';

const actionClass =
  'inline-flex min-h-[var(--hud-control)] items-center justify-center rounded-full border border-[var(--hud-border)] px-4 font-[family-name:var(--font-ui)]';
const primaryClass = `${actionClass} border-[var(--color-accent)] bg-[var(--color-accent)] text-[var(--color-on-accent)]`;

const categoryTitleKey = (category: ConsentCategory): I18nKey =>
  `consent.category.${category}.title` as I18nKey;
const categoryDescriptionKey = (category: ConsentCategory): I18nKey =>
  `consent.category.${category}.description` as I18nKey;

function defaultChoices(): ConsentChoices {
  const stored = readConsent();
  if (stored) {
    return {
      preferences: stored.preferences,
      experience: stored.experience,
      marketing: stored.marketing,
    };
  }
  return {
    preferences: true,
    experience: true,
    marketing: true,
  };
}

export type ConsentCustomizeProps = {
  locale: Locale;
  tone: SceneTone;
  open: boolean;
  returnFocusRef?: RefObject<HTMLElement | null>;
  onClose: () => void;
  onConfirm: (choices: ConsentChoices) => void;
  onDecline: () => void;
};

export function ConsentCustomize({
  locale,
  tone,
  open,
  returnFocusRef,
  onClose,
  onConfirm,
  onDecline,
}: ConsentCustomizeProps) {
  const baseId = useId();
  const titleId = `${baseId}-title`;
  const panelRef = useRef<HTMLDivElement>(null);
  const declineRef = useRef<HTMLButtonElement>(null);
  const [choices, setChoices] = useState<ConsentChoices>(() => defaultChoices());

  useEffect(() => {
    if (!open) {
      return;
    }
    declineRef.current?.focus();
    const onKeyDown = (event: KeyboardEvent) => {
      if (shouldCloseCustomizeOnEscape(event.key, true)) {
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
    returnFocusRef?.current?.focus();
  }, [open, returnFocusRef]);

  if (!open) {
    return null;
  }

  const setCategory = (category: ConsentCategory, checked: boolean) => {
    setChoices((prev) => ({ ...prev, [category]: checked }));
  };

  return (
    <div className="pointer-events-auto fixed inset-0 z-[60] flex items-center justify-center bg-[color-mix(in_srgb,var(--hud-bg)_40%,transparent)] p-4">
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="consent-customize w-full max-w-lg rounded-2xl border border-[var(--hud-border)] bg-[var(--hud-surface)] p-6 text-[var(--hud-fg)] shadow-[var(--hud-shadow)]"
        data-tone={tone}
      >
        <h2
          id={titleId}
          className="font-[family-name:var(--font-display)] text-2xl text-[var(--color-accent)]"
        >
          {t(locale, 'consent.customize.title')}
        </h2>
        <p className="mt-2 text-sm text-[var(--hud-fg-muted)]">
          {t(locale, 'consent.customize.signInNote')}
        </p>
        <ul className="mt-4 divide-y divide-[var(--hud-border)]">
          {CONSENT_CATEGORIES.map((category) => (
            <li key={category} className="flex items-center gap-3 py-3">
              <label className="flex flex-1 flex-col gap-1">
                <span className="font-[family-name:var(--font-ui)]">
                  {t(locale, categoryTitleKey(category))}
                </span>
                <span className="text-sm text-[var(--hud-fg-muted)]">
                  {t(locale, categoryDescriptionKey(category))}
                </span>
                <input
                  type="checkbox"
                  className="consent-customize__switch mt-2"
                  checked={choices[category]}
                  onChange={(event) => setCategory(category, event.target.checked)}
                />
              </label>
            </li>
          ))}
        </ul>
        <div className="mt-6 flex flex-wrap justify-end gap-2">
          <button
            ref={declineRef}
            type="button"
            className={actionClass}
            onClick={onDecline}
          >
            {t(locale, 'consent.banner.decline')}
          </button>
          <button
            type="button"
            className={primaryClass}
            onClick={() => onConfirm(choices)}
          >
            {t(locale, 'consent.customize.confirm')}
          </button>
        </div>
      </div>
    </div>
  );
}