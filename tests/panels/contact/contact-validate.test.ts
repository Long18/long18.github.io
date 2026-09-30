import { describe, expect, it } from 'vitest';

import {
  CONTACT_FIELD_MAX,
  contactFormIsValid,
  isValidContactEmail,
  validateContactForm,
} from '../../../src/panels/contact/contact-validate';
import { EMPTY_CONTACT_FORM } from '../../../src/panels/contact/contact-form-types';

describe('validateContactForm', () => {
  it('flags empty required fields', () => {
    const errors = validateContactForm(EMPTY_CONTACT_FORM);
    expect(errors.name).toBe('required');
    expect(errors.email).toBe('required');
    expect(errors.subject).toBe('required');
    expect(errors.message).toBe('required');
    expect(contactFormIsValid(errors)).toBe(false);
  });

  it('rejects invalid email shape', () => {
    const errors = validateContactForm({
      ...EMPTY_CONTACT_FORM,
      name: 'A',
      email: 'not-an-email',
      subject: 'Hi',
      message: 'Body',
    });
    expect(errors.email).toBe('email');
  });

  it('accepts a complete valid payload', () => {
    const errors = validateContactForm({
      name: 'Long',
      email: 'long@example.com',
      subject: 'Hello',
      message: 'Notes',
    });
    expect(contactFormIsValid(errors)).toBe(true);
  });

  it('enforces max lengths', () => {
    const errors = validateContactForm({
      name: 'x'.repeat(CONTACT_FIELD_MAX.name + 1),
      email: `${'a'.repeat(CONTACT_FIELD_MAX.email)}@example.com`,
      subject: 'x'.repeat(CONTACT_FIELD_MAX.subject + 1),
      message: 'x'.repeat(CONTACT_FIELD_MAX.message + 1),
    });
    expect(errors.name).toBe('maxLength');
    expect(errors.subject).toBe('maxLength');
    expect(errors.message).toBe('maxLength');
  });
});

describe('isValidContactEmail', () => {
  it('matches common valid addresses', () => {
    expect(isValidContactEmail('user.name+tag@example.co.uk')).toBe(true);
    expect(isValidContactEmail('bad@')).toBe(false);
  });
});