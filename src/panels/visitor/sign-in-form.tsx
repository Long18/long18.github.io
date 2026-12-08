import { useId, useState, useSyncExternalStore, type FormEvent } from 'react';

import { isExperienceConsentGiven, isGlobalPrivacyControlEnabled, subscribeConsent } from '../../analytics/consent-gate';
import type { Locale } from '../../i18n/messages';
import { visitorText } from '../../i18n/visitor-messages';
import { sendSignInLink, signInWithProvider } from '../../visitor/visitor-actions';
import { loadVisitorAuth, type OAuthProvider } from '../../visitor/visitor-auth-api';
import { visitorOAuthProviders } from '../../visitor/visitor-auth-flags';
import { ProviderButton } from './provider-button';

type Consent = 'ask' | 'kept' | 'gpc';
type Status = 'idle' | 'sending' | 'sent' | 'error';

const readConsent = (): Consent =>
  isGlobalPrivacyControlEnabled() ? 'gpc' : isExperienceConsentGiven() ? 'kept' : 'ask';
// The prerendered page cannot know the visitor's consent; hydration starts from the box and then reads it.
const serverConsent = (): Consent => 'ask';
// Build-time flags: the same on the server and in the browser.
const PROVIDERS = visitorOAuthProviders();

/**
 * Email link and provider sign-in (D66). The "keep my XP" box is the form's only way to turn Experience tracking on,
 * unticked until the visitor ticks it; it is not shown when they already accepted, or when the browser sends GPC.
 */
export function SignInForm({ locale, redirectTo }: { locale: Locale; /** Path the link returns to; this page by default. */ redirectTo?: string }) {
  const id = useId();
  const consent = useSyncExternalStore(subscribeConsent, readConsent, serverConsent);
  const [keep, setKeep] = useState(false);
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<Status>('idle');

  const back = () => (redirectTo ? new URL(redirectTo, window.location.href).href : window.location.href.split('#')[0]!);
  const options = () => ({ keepXp: consent === 'ask' && keep, redirectTo: back() });
  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    setStatus('sending');
    sendSignInLink(loadVisitorAuth, email, options())
      .then(() => setStatus('sent'))
      .catch(() => setStatus('error'));
  };
  const onProvider = (provider: OAuthProvider) => {
    // On success the provider page replaces this one.
    signInWithProvider(loadVisitorAuth, provider, options()).catch(() => setStatus('error'));
  };

  return (
    <form className="sign-in" onSubmit={onSubmit}>
      <h2 className="sign-in__title">{visitorText(locale, 'signin.title')}</h2>
      <p className="sign-in__lead">{visitorText(locale, 'signin.lead')}</p>
      {consent === 'ask' ? (
        <label className="sign-in__keep">
          <input type="checkbox" checked={keep} onChange={(event) => setKeep(event.target.checked)} />
          <span>{visitorText(locale, 'signin.keep')}</span>
        </label>
      ) : (
        <p className="sign-in__note">{visitorText(locale, consent === 'gpc' ? 'signin.gpc' : 'signin.kept')}</p>
      )}
      <label className="sign-in__label" htmlFor={`${id}-email`}>
        {visitorText(locale, 'signin.email')}
      </label>
      <input
        id={`${id}-email`}
        className="sign-in__input"
        type="email"
        autoComplete="email"
        required
        value={email}
        onChange={(event) => setEmail(event.target.value)}
      />
      <button className="sign-in__send" type="submit" disabled={status === 'sending'}>
        {visitorText(locale, status === 'sending' ? 'signin.sending' : 'signin.send')}
      </button>
      {PROVIDERS.map((provider) => (
        <ProviderButton
          key={provider}
          provider={provider}
          label={visitorText(locale, provider === 'google' ? 'signin.google' : 'signin.github')}
          onClick={() => onProvider(provider)}
        />
      ))}
      <p className="sign-in__status" role="status">
        {status === 'sent' ? visitorText(locale, 'signin.sent', { email: email.trim() }) : null}
        {status === 'error' ? visitorText(locale, 'signin.error') : null}
      </p>
    </form>
  );
}
