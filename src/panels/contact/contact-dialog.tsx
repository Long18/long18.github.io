import {
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type FormEvent,
  type RefObject,
} from 'react';
import { X } from 'runeicons-react/icons/X';

import type { ContentSnapshot } from '../../content/snapshot/build-snapshot';
import type { Locale } from '../../i18n';
import { t } from '../../i18n';
import { buildContactMailtoHref } from './contact-mailto';
import { ContactFormFields } from './contact-form-fields';
import {
  EMPTY_CONTACT_FORM,
  type ContactFieldErrors,
  type ContactFormField,
  type ContactFormValues,
  type ContactSubmitStatus,
} from './contact-form-types';
import { sendContactEmail } from './contact-send';
import { ContactDialogLinks } from './contact-dialog-links';
import {
  contactDialogTitleId,
  dispatchContactMuffle,
  trapTabKey,
} from './contact-dialog-helpers';
import { contactFormIsValid, validateContactForm } from './contact-validate';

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
  const formId = `${baseId}-form`;
  const panelRef = useRef<HTMLFormElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const { profile } = snapshot;

  const [values, setValues] = useState<ContactFormValues>(EMPTY_CONTACT_FORM);
  const [errors, setErrors] = useState<ContactFieldErrors>({});
  const [status, setStatus] = useState<ContactSubmitStatus>('idle');

  const resetForm = useCallback(() => {
    setValues(EMPTY_CONTACT_FORM);
    setErrors({});
    setStatus('idle');
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined' || !open) {
      return;
    }
    dispatchContactMuffle(window, true);
    return () => dispatchContactMuffle(window, false);
  }, [open]);

  const handleClose = useCallback(() => {
    resetForm();
    onClose();
  }, [onClose, resetForm]);

  useEffect(() => {
    if (!open) {
      return;
    }
    closeRef.current?.focus();
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        handleClose();
        return;
      }
      if (panelRef.current) {
        trapTabKey(event, panelRef.current);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, handleClose]);

  useEffect(() => {
    if (open) {
      return;
    }
    returnFocusRef.current?.focus();
  }, [open, returnFocusRef]);

  const onFieldChange = useCallback((field: ContactFormField, value: string) => {
    setValues((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => {
      if (!prev[field]) {
        return prev;
      }
      const next = { ...prev };
      delete next[field];
      return next;
    });
  }, []);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const nextErrors = validateContactForm(values);
    setErrors(nextErrors);
    if (!contactFormIsValid(nextErrors)) {
      return;
    }
    setStatus('sending');
    try {
      await sendContactEmail(values);
      setStatus('sent');
      setValues(EMPTY_CONTACT_FORM);
    } catch {
      setStatus('failed');
    }
  };

  if (!open) {
    return null;
  }

  const mailtoHref = buildContactMailtoHref(profile.email, values);
  const submitLabel =
    status === 'sending'
      ? t(locale, 'contact.form.sending')
      : status === 'sent'
        ? t(locale, 'contact.form.sent')
        : t(locale, 'contact.form.send');

  return (
    <div className="pointer-events-auto fixed inset-0 z-50 flex items-center justify-center bg-[color-mix(in_srgb,var(--hud-bg)_40%,transparent)] p-4 backdrop-blur-[6px]">
      <form
        id={formId}
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="w-full max-w-md rounded-2xl border border-[var(--hud-border)] bg-[var(--hud-surface)] p-6 text-[var(--hud-fg)] shadow-[var(--hud-shadow)]"
        onSubmit={handleSubmit}
        noValidate
      >
        <h2
          id={titleId}
          className="font-[family-name:var(--font-display)] text-2xl text-[var(--color-accent)]"
        >
          {t(locale, 'hud.dock.cta')}
        </h2>
        <ContactFormFields
          locale={locale}
          idPrefix={baseId}
          values={values}
          errors={errors}
          status={status}
          onChange={onFieldChange}
          mailtoFallbackHref={status === 'failed' ? mailtoHref : undefined}
        />
        <ContactDialogLinks locale={locale} snapshot={snapshot} />
        <div className="mt-6 flex justify-end gap-2">
          <button
            ref={closeRef}
            type="button"
            className="inline-flex min-h-[var(--hud-control)] items-center gap-2 rounded-full border border-[var(--hud-border)] px-4"
            onClick={handleClose}
            aria-label={t(locale, 'hud.contact.close.aria')}
          >
            <X size={20} aria-hidden="true" />
            <span>{t(locale, 'panels.explore.card.close')}</span>
          </button>
          <button
            type="submit"
            className="inline-flex min-h-[var(--hud-control)] items-center rounded-full border border-[var(--hud-border)] bg-[var(--color-accent)] px-4 font-medium text-[var(--color-on-accent)] disabled:opacity-60"
            disabled={status === 'sending'}
          >
            {submitLabel}
          </button>
        </div>
      </form>
    </div>
  );
}