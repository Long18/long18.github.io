import type { ChangeEvent } from 'react';

import type { Locale } from '../../i18n';
import { t } from '../../i18n';
import { CONTACT_FIELD_MAX } from './contact-validate';
import {
  contactFieldErrorText,
  contactFieldLabel,
} from './contact-form-i18n';
import type {
  ContactFieldErrors,
  ContactFormField,
  ContactFormValues,
  ContactSubmitStatus,
} from './contact-form-types';
import { contactStatusLiveText } from './contact-status-text';

const inputClass =
  'w-full min-h-[var(--hud-control)] rounded-[var(--radius-sm,0.375rem)] border border-[var(--hud-border)] bg-[var(--hud-bg)] px-3 py-2 text-[var(--hud-fg)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-focus)]';

const fields: ContactFormField[] = ['name', 'email', 'subject', 'message'];

export type ContactFormFieldsProps = {
  locale: Locale;
  idPrefix: string;
  values: ContactFormValues;
  errors: ContactFieldErrors;
  status: ContactSubmitStatus;
  disabled?: boolean;
  onChange: (field: ContactFormField, value: string) => void;
  mailtoFallbackHref?: string;
};

export function ContactFormFields({
  locale,
  idPrefix,
  values,
  errors,
  status,
  disabled = false,
  onChange,
  mailtoFallbackHref,
}: ContactFormFieldsProps) {
  const statusText = contactStatusLiveText(locale, status);
  const busy = status === 'sending';

  return (
    <>
      <p className="mb-4 text-[var(--hud-fg-muted)]">
        {t(locale, 'contact.form.intro')}
      </p>
      <div
        className="sr-only"
        aria-live="polite"
        aria-atomic="true"
        role="status"
      >
        {statusText}
      </div>
      {fields.map((field) => {
        const errorKey = errors[field];
        const errorId = `${idPrefix}-${field}-error`;
        const inputId = `${idPrefix}-${field}`;
        const describedBy = errorKey ? errorId : undefined;
        const isTextarea = field === 'message';
        const common = {
          id: inputId,
          name: field,
          className: inputClass,
          value: values[field],
          disabled: disabled || busy,
          'aria-invalid': errorKey ? true : undefined,
          'aria-describedby': describedBy,
          maxLength: CONTACT_FIELD_MAX[field],
          onChange: (
            event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
          ) => onChange(field, event.target.value),
        } as const;
        return (
          <label key={field} className="mb-4 grid gap-1">
            <span className="text-sm font-medium">{contactFieldLabel(locale, field)}</span>
            {isTextarea ? (
              <textarea
                {...common}
                rows={5}
                className={`${inputClass} min-h-24 resize-y`}
                autoComplete="off"
                required
              />
            ) : (
              <input
                {...common}
                type={field === 'email' ? 'email' : 'text'}
                autoComplete={
                  field === 'name'
                    ? 'name'
                    : field === 'email'
                      ? 'email'
                      : 'off'
                }
                required
              />
            )}
            {errorKey ? (
              <span id={errorId} className="text-sm text-[var(--color-signal,#c41e3a)]">
                {contactFieldErrorText(locale, field, errorKey)}
              </span>
            ) : null}
          </label>
        );
      })}
      {status === 'failed' && mailtoFallbackHref ? (
        <p className="mb-4 text-sm">
          <a
            href={mailtoFallbackHref}
            className="underline decoration-[var(--hud-line)] underline-offset-4 hover:decoration-[var(--color-accent)]"
          >
            {t(locale, 'contact.form.fallbackMailto')}
          </a>
        </p>
      ) : null}
    </>
  );
}