import type { ContactFormValues } from './contact-form-types';
import { readEmailJsConfig } from './emailjs-config';

const EMAILJS_SEND_URL = 'https://api.emailjs.com/api/v1.0/email/send';
export const CONTACT_SEND_TIMEOUT_MS = 10_000;

export type ContactSendFailure = 'http' | 'timeout' | 'network';

export class ContactSendError extends Error {
  readonly kind: ContactSendFailure;

  constructor(kind: ContactSendFailure, message?: string) {
    super(message ?? kind);
    this.name = 'ContactSendError';
    this.kind = kind;
  }
}

function templateParams(data: ContactFormValues): Record<string, string> {
  const name = data.name.trim();
  const email = data.email.trim();
  const subject = data.subject.trim();
  const message = data.message.trim();
  return {
    from_name: name,
    from_email: email,
    subject,
    message,
    reply_to: email,
    user_name: name,
    user_email: email,
    user_message: message,
  };
}

export async function sendContactEmail(data: ContactFormValues): Promise<void> {
  const { serviceId, templateId, publicKey } = readEmailJsConfig();
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), CONTACT_SEND_TIMEOUT_MS);

  try {
    const response = await fetch(EMAILJS_SEND_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        service_id: serviceId,
        template_id: templateId,
        user_id: publicKey,
        template_params: templateParams(data),
      }),
      signal: controller.signal,
    });
    if (!response.ok) {
      throw new ContactSendError('http', `HTTP ${response.status}`);
    }
  } catch (error) {
    if (error instanceof ContactSendError) {
      throw error;
    }
    if (error instanceof Error && error.name === 'AbortError') {
      throw new ContactSendError('timeout');
    }
    throw new ContactSendError('network');
  } finally {
    clearTimeout(timeoutId);
  }
}