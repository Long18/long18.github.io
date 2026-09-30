import type { Locale } from '../../i18n';
import { t } from '../../i18n';
import { buildContactMailtoHref } from '../../panels/contact/contact-mailto';
import { contactFieldErrorText } from '../../panels/contact/contact-form-i18n';
import {
  EMPTY_CONTACT_FORM,
  type ContactFieldErrorKey,
  type ContactFormField,
  type ContactFormValues,
} from '../../panels/contact/contact-form-types';
import { sendContactEmail } from '../../panels/contact/contact-send';
import { contactFormIsValid, validateContactForm } from '../../panels/contact/contact-validate';
import { contactStatusLiveText } from '../../panels/contact/contact-status-text';

const FIELD_NAMES: ContactFormField[] = ['name', 'email', 'subject', 'message'];

type EnhanceOptions = {
  locale: Locale;
  inbox: string;
};

function readValues(form: HTMLFormElement): ContactFormValues {
  const data = new FormData(form);
  const read = (field: ContactFormField): string => {
    const value = data.get(field);
    return typeof value === 'string' ? value : '';
  };
  return {
    name: read('name'),
    email: read('email'),
    subject: read('subject'),
    message: read('message'),
  };
}

function setFieldError(
  form: HTMLFormElement,
  locale: Locale,
  field: ContactFormField,
  key: ContactFieldErrorKey,
): void {
  const input = form.elements.namedItem(field);
  if (!(input instanceof HTMLElement)) {
    return;
  }
  input.setAttribute('aria-invalid', 'true');
  const errorId = `${form.id}-${field}-error`;
  let errorEl = form.querySelector<HTMLElement>(`#${CSS.escape(errorId)}`);
  if (!errorEl) {
    errorEl = document.createElement('span');
    errorEl.id = errorId;
    errorEl.className = 'contact-form__error';
    input.insertAdjacentElement('afterend', errorEl);
  }
  input.setAttribute('aria-describedby', errorId);
  errorEl.textContent = contactFieldErrorText(locale, field, key);
}

function clearFieldErrors(form: HTMLFormElement): void {
  for (const field of FIELD_NAMES) {
    const input = form.elements.namedItem(field);
    if (input instanceof HTMLElement) {
      input.removeAttribute('aria-invalid');
      input.removeAttribute('aria-describedby');
    }
    const errorId = `${form.id}-${field}-error`;
    form.querySelector(`#${CSS.escape(errorId)}`)?.remove();
  }
}

function setStatus(form: HTMLFormElement, locale: Locale, status: Parameters<typeof contactStatusLiveText>[1]): void {
  const region = form.querySelector<HTMLElement>('[data-contact-status]');
  if (region) {
    region.textContent = contactStatusLiveText(locale, status);
  }
  const submit = form.querySelector<HTMLButtonElement>('button[type="submit"]');
  if (!submit) {
    return;
  }
  if (status === 'sending') {
    submit.disabled = true;
    submit.textContent = t(locale, 'contact.form.sending');
  } else if (status === 'sent') {
    submit.disabled = false;
    submit.textContent = t(locale, 'contact.form.sent');
  } else if (status === 'failed') {
    submit.disabled = false;
    submit.textContent = t(locale, 'contact.form.send');
  } else {
    submit.disabled = false;
    submit.textContent = t(locale, 'contact.form.send');
  }
}

function ensureFallbackLink(
  form: HTMLFormElement,
  locale: Locale,
  href: string,
): void {
  let link = form.querySelector<HTMLAnchorElement>('[data-contact-mailto]');
  if (!link) {
    link = document.createElement('a');
    link.setAttribute('data-contact-mailto', '');
    link.href = href;
    link.textContent = t(locale, 'contact.form.fallbackMailto');
    const status = form.querySelector('[data-contact-status]');
    status?.insertAdjacentElement('afterend', link);
  } else {
    link.href = href;
    link.hidden = false;
  }
}

export function enhanceContactForm(root: ParentNode, options: EnhanceOptions): void {
  const form = root.querySelector<HTMLFormElement>('form[data-contact-form]');
  if (!form || form.dataset.contactEnhanced === 'true') {
    return;
  }
  form.dataset.contactEnhanced = 'true';

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    clearFieldErrors(form);
    const values = readValues(form);
    const errors = validateContactForm(values);
    if (!contactFormIsValid(errors)) {
      for (const [field, key] of Object.entries(errors) as [
        ContactFormField,
        ContactFieldErrorKey,
      ][]) {
        setFieldError(form, options.locale, field, key);
      }
      setStatus(form, options.locale, 'idle');
      return;
    }
    setStatus(form, options.locale, 'sending');
    form.querySelector<HTMLAnchorElement>('[data-contact-mailto]')?.remove();
    try {
      await sendContactEmail(values);
      setStatus(form, options.locale, 'sent');
      form.reset();
    } catch {
      setStatus(form, options.locale, 'failed');
      ensureFallbackLink(
        form,
        options.locale,
        buildContactMailtoHref(options.inbox, values),
      );
    }
  });
}

export const PLAIN_CONTACT_FORM_ID = 'plain-contact-form';

export function emptyContactFormValues(): ContactFormValues {
  return { ...EMPTY_CONTACT_FORM };
}