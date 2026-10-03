import type { Locale } from '../../i18n';
import { t } from '../../i18n';
import {
  visitorOAuthProviders,
  type VisitorOAuthProvider,
} from '../../visitor/visitor-auth-flags';
import type { VisitorClient } from '../../visitor/visitor-client';

function backPath(doc: Document): string {
  const params = new URLSearchParams(doc.defaultView?.location.search ?? '');
  const back = params.get('back');
  if (back && back.startsWith('/')) {
    return back;
  }
  const signIn = doc.querySelector<HTMLElement>('[data-visitor-sign-in]');
  return signIn?.dataset.backDefault ?? '/';
}

export function signInRedirectIfSession(doc: Document, signedIn: boolean): void {
  if (signedIn && doc.querySelector('[data-visitor-sign-in]')) {
    doc.defaultView?.location.replace(backPath(doc));
  }
}

function showOAuthButtons(root: ParentNode, locale: Locale): void {
  const providers = visitorOAuthProviders();
  for (const provider of providers) {
    const button = root.querySelector<HTMLButtonElement>(
      `[data-provider="${provider}"]`,
    );
    if (button) {
      button.hidden = false;
    }
  }
  const status = root.querySelector<HTMLElement>('[data-visitor-oauth-status]');
  if (!status) {
    return;
  }
  if (providers.length === 0) {
    status.hidden = false;
    status.textContent = t(locale, 'visitor.signIn.oauthNone');
  }
}

export async function wireSignIn(
  root: ParentNode,
  locale: Locale,
  client: VisitorClient,
): Promise<void> {
  const host = root.querySelector('[data-visitor-sign-in]');
  if (!host) {
    return;
  }
  showOAuthButtons(host, locale);
  const mePath = host.getAttribute('data-me-path') ?? '/me/';
  const emailForm = host.querySelector<HTMLFormElement>('[data-visitor-email]');
  const emailStatus = host.querySelector<HTMLElement>('[data-visitor-email-status]');

  emailForm?.addEventListener('submit', async (event) => {
    event.preventDefault();
    const input = emailForm.querySelector<HTMLInputElement>('#visitor-email');
    if (!input || !emailStatus) {
      return;
    }
    if (!input.checkValidity()) {
      emailStatus.textContent = t(locale, 'visitor.signIn.emailInvalid');
      return;
    }
    emailStatus.textContent = t(locale, 'visitor.signIn.emailSending');
    const { error } = await client.signInWithEmail(input.value, mePath);
    emailStatus.textContent = error
      ? t(locale, 'visitor.signIn.emailError')
      : t(locale, 'visitor.signIn.emailSent').replace('{email}', input.value);
  });

  host.querySelectorAll<HTMLButtonElement>('[data-provider]').forEach((button) => {
    button.addEventListener('click', async () => {
      const provider = button.dataset.provider as VisitorOAuthProvider | undefined;
      if (!provider) {
        return;
      }
      const status = host.querySelector<HTMLElement>('[data-visitor-oauth-status]');
      if (status) {
        status.hidden = false;
        status.textContent = t(locale, 'visitor.signIn.oauthStarting').replace(
          '{provider}',
          provider,
        );
      }
      await client.signInWithOAuth(provider, mePath);
    });
  });
}