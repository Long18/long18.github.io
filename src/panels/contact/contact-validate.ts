import type {
  ContactFieldErrorKey,
  ContactFieldErrors,
  ContactFormField,
  ContactFormValues,
} from './contact-form-types';

export const CONTACT_FIELD_MAX: Record<ContactFormField, number> = {
  name: 120,
  email: 254,
  subject: 200,
  message: 5000,
};

const EMAIL_PATTERN =
  /^(([^<>()[\]\\.,;:\s@"]+(\.[^<>()[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/;

function trimField(value: string): string {
  return value.trim();
}

export function isValidContactEmail(email: string): boolean {
  return EMAIL_PATTERN.test(email);
}

export function validateContactForm(
  values: ContactFormValues,
): ContactFieldErrors {
  const errors: ContactFieldErrors = {};

  const apply = (
    field: ContactFormField,
    key: ContactFieldErrorKey,
  ): void => {
    if (!errors[field]) {
      errors[field] = key;
    }
  };

  const name = trimField(values.name);
  if (!name) {
    apply('name', 'required');
  } else if (name.length > CONTACT_FIELD_MAX.name) {
    apply('name', 'maxLength');
  }

  const email = trimField(values.email);
  if (!email) {
    apply('email', 'required');
  } else if (email.length > CONTACT_FIELD_MAX.email) {
    apply('email', 'maxLength');
  } else if (!isValidContactEmail(email)) {
    apply('email', 'email');
  }

  const subject = trimField(values.subject);
  if (!subject) {
    apply('subject', 'required');
  } else if (subject.length > CONTACT_FIELD_MAX.subject) {
    apply('subject', 'maxLength');
  }

  const message = trimField(values.message);
  if (!message) {
    apply('message', 'required');
  } else if (message.length > CONTACT_FIELD_MAX.message) {
    apply('message', 'maxLength');
  }

  return errors;
}

export function contactFormIsValid(errors: ContactFieldErrors): boolean {
  return Object.keys(errors).length === 0;
}