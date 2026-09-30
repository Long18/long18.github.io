import type { ContactFormValues } from './contact-form-types';

export function buildContactMailtoHref(
  inbox: string,
  data: ContactFormValues,
): string {
  const subject = data.subject.trim();
  const body = [
    `Name: ${data.name.trim()}`,
    `Email: ${data.email.trim()}`,
    '',
    data.message.trim(),
  ].join('\n');
  const params = new URLSearchParams({
    subject,
    body,
  });
  return `mailto:${inbox}?${params.toString()}`;
}