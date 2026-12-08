import { isGlobalPrivacyControlEnabled, readConsentState, writeConsentState } from '../analytics/consent-gate';
import { trackEvent } from '../analytics/track';
import { forgetGuestXp } from '../app/attach-guest-xp';
import { clearSignInMark, markSignInStarted } from './sign-in-mark';
import type { LoadVisitorAuth, OAuthProvider, VisitorAuthApi } from './visitor-auth-api';

export type SignInOptions = {
  /** The visitor ticked "keep my XP": Experience tracking is turned on, the only way this form changes consent. */
  keepXp: boolean;
  /** Where the email link or the provider sends the visitor back. */
  redirectTo: string;
};

async function start(load: LoadVisitorAuth, method: string, options: SignInOptions, go: (api: VisitorAuthApi) => Promise<void>) {
  const api = await load();
  if (!api) throw new Error('Sign-in is not configured');
  if (options.keepXp && !isGlobalPrivacyControlEnabled()) {
    const state = readConsentState();
    writeConsentState({ preferences: state?.preferences === 'accepted', experience: true, marketing: state?.marketing === 'accepted' });
  }
  trackEvent({ event_name: 'auth_signin_started', event_category: 'auth', properties: { method } });
  markSignInStarted();
  try {
    await go(api);
  } catch (error) {
    clearSignInMark();
    trackEvent({ event_name: 'auth_signin_failed', event_category: 'auth', properties: { method } });
    throw error;
  }
}

export function sendSignInLink(load: LoadVisitorAuth, email: string, options: SignInOptions): Promise<void> {
  return start(load, 'email', options, (api) => api.sendLink(email.trim(), options.redirectTo));
}

export function signInWithProvider(load: LoadVisitorAuth, provider: OAuthProvider, options: SignInOptions): Promise<void> {
  return start(load, provider, options, (api) => api.oauth(provider, options.redirectTo));
}

export async function signOutVisitor(load: LoadVisitorAuth): Promise<void> {
  const api = await load();
  if (!api) return;
  trackEvent({ event_name: 'auth_signout', event_category: 'auth' });
  await api.signOut();
}

/** Deletes the account and everything recorded under it, then the XP kept on this device. */
export async function deleteVisitorAccount(load: LoadVisitorAuth): Promise<void> {
  const api = await load();
  if (!api) throw new Error('Sign-in is not configured');
  await api.deleteAccount();
  forgetGuestXp();
}
