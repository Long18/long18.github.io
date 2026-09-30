export type ContactFormField = 'name' | 'email' | 'subject' | 'message';

export type ContactFormValues = Record<ContactFormField, string>;

export type ContactFieldErrorKey =
  | 'required'
  | 'email'
  | 'maxLength';

export type ContactFieldErrors = Partial<
  Record<ContactFormField, ContactFieldErrorKey>
>;

export type ContactSubmitStatus = 'idle' | 'sending' | 'sent' | 'failed';

export const EMPTY_CONTACT_FORM: ContactFormValues = {
  name: '',
  email: '',
  subject: '',
  message: '',
};