import { afterEach, describe, expect, it, vi } from 'vitest';

import { EMPTY_CONTACT_FORM } from '../../../src/panels/contact/contact-form-types';
import {
  CONTACT_SEND_TIMEOUT_MS,
  ContactSendError,
  sendContactEmail,
} from '../../../src/panels/contact/contact-send';

const payload = {
  ...EMPTY_CONTACT_FORM,
  name: 'Long',
  email: 'long@example.com',
  subject: 'Hi',
  message: 'Hello',
};

describe('sendContactEmail', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('posts legacy template params to EmailJS', async () => {
    const fetchMock = vi.fn().mockResolvedValue({ ok: true });
    vi.stubGlobal('fetch', fetchMock);
    await sendContactEmail(payload);
    expect(fetchMock).toHaveBeenCalledOnce();
    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(url).toBe('https://api.emailjs.com/api/v1.0/email/send');
    const body = JSON.parse(String(init.body)) as {
      service_id: string;
      template_id: string;
      user_id: string;
      template_params: Record<string, string>;
    };
    expect(body.service_id).toBe('service_hof5kws');
    expect(body.template_id).toBe('template_o63z3uu');
    expect(body.user_id).toBe('gbVl4O36WE4Wu7zua');
    expect(body.template_params.from_name).toBe('Long');
    expect(body.template_params.reply_to).toBe('long@example.com');
    expect(body.template_params.user_message).toBe('Hello');
  });

  it('throws on HTTP errors', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: false, status: 503 }));
    await expect(sendContactEmail(payload)).rejects.toMatchObject({
      kind: 'http',
    } satisfies Partial<ContactSendError>);
  });

  it('throws on timeout', async () => {
    vi.useFakeTimers();
    vi.stubGlobal(
      'fetch',
      vi.fn((_url: string, init?: RequestInit) => {
        return new Promise<Response>((_resolve, reject) => {
          init?.signal?.addEventListener('abort', () => {
            const err = new Error('aborted');
            err.name = 'AbortError';
            reject(err);
          });
        });
      }),
    );
    const pending = sendContactEmail(payload);
    const assertion = expect(pending).rejects.toMatchObject({
      kind: 'timeout',
    } satisfies Partial<ContactSendError>);
    await vi.advanceTimersByTimeAsync(CONTACT_SEND_TIMEOUT_MS + 50);
    await assertion;
    vi.useRealTimers();
  });
});