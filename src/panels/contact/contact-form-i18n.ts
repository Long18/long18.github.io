import type { I18nKey, Locale } from '../../i18n';
import { t } from '../../i18n';
import type { ContactFieldErrorKey, ContactFormField } from './contact-form-types';

const FIELD_LABEL: Record<ContactFormField, I18nKey> = {
  name: 'contact.form.label.name',
  email: 'contact.form.label.email',
  subject: 'contact.form.label.subject',
  message: 'contact.form.label.message',
};

const FIELD_ERROR: Record<ContactFormField, Record<ContactFieldErrorKey, I18nKey>> = {
  name: {
    required: 'contact.form.error.nameRequired',
    email: 'contact.form.error.nameRequired',
    maxLength: 'contact.form.error.nameTooLong',
  },
  email: {
    required: 'contact.form.error.emailRequired',
    email: 'contact.form.error.emailInvalid',
    maxLength: 'contact.form.error.emailTooLong',
  },
  subject: {
    required: 'contact.form.error.subjectRequired',
    email: 'contact.form.error.subjectRequired',
    maxLength: 'contact.form.error.subjectTooLong',
  },
  message: {
    required: 'contact.form.error.messageRequired',
    email: 'contact.form.error.messageRequired',
    maxLength: 'contact.form.error.messageTooLong',
  },
};

export function contactFieldLabel(locale: Locale, field: ContactFormField): string {
  return t(locale, FIELD_LABEL[field]);
}

export function contactFieldErrorText(
  locale: Locale,
  field: ContactFormField,
  key: ContactFieldErrorKey,
): string {
  return t(locale, FIELD_ERROR[field][key]);
}