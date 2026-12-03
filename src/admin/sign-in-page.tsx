import { useState } from 'react';
import { useNavigate } from 'react-router';
import { siGithub, siGoogle } from 'simple-icons';

import { adminText } from './admin-text';
import { BrandIcon } from './brand-icon';
import { isLocalSupabaseUrl } from './local-supabase-url';
import type { OAuthProvider } from './oauth-login';
import { supabaseClient } from './supabase-client';
import './admin-signin.css';

type SignInPageViewProps = {
  email: string;
  sent: boolean;
  errorMessage: string | null;
  isPending: boolean;
  onEmailChange: (value: string) => void;
  onSubmit: (event: React.FormEvent) => void;
  onLocalSignIn?: () => void;
  onProvider?: (provider: OAuthProvider) => void;
};

const showLocalSignIn = isLocalSupabaseUrl(import.meta.env.VITE_SUPABASE_URL);

export function SignInPageView({
  email,
  sent,
  errorMessage,
  isPending,
  onEmailChange,
  onSubmit,
  onLocalSignIn,
  onProvider,
}: SignInPageViewProps) {
  if (sent) {
    return (
      <div className="signin" data-sent="">
        <main className="card">
          <h1>{adminText.signInCheckEmailTitle}</h1>
          <p>{adminText.signInCheckEmailBody}</p>
        </main>
      </div>
    );
  }

  return (
    <div className="signin">
      <main className="card">
        <h1>{adminText.signInTitle}</h1>
        <p>{adminText.signInIntro}</p>
        {onProvider ? (
          <div className="signin__providers">
            <button className="btn" type="button" disabled>
              <BrandIcon icon={siGoogle} />
              {adminText.signInWithGoogle}
              <span className="signin__badge">{adminText.signInComingSoon}</span>
            </button>
            <button
              className="btn"
              type="button"
              disabled={isPending}
              onClick={() => onProvider('github')}
            >
              <BrandIcon icon={siGithub} />
              {adminText.signInWithGitHub}
            </button>
            <p className="signin__or">{adminText.signInOr}</p>
          </div>
        ) : null}
        <form className="signin__form" onSubmit={onSubmit}>
          <div className="field">
            <label htmlFor="admin-email">{adminText.signInEmailLabel}</label>
            <input
              id="admin-email"
              className="input"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(event) => onEmailChange(event.target.value)}
              placeholder={adminText.signInEmailPlaceholder}
            />
            {errorMessage ? (
              <p className="signin__error" role="alert">
                {errorMessage}
              </p>
            ) : null}
          </div>
          <button className="btn btn--primary" type="submit" disabled={isPending}>
            {adminText.signInSubmit}
          </button>
          {onLocalSignIn ? (
            <button
              className="btn signin__local"
              type="button"
              disabled={isPending}
              onClick={onLocalSignIn}
            >
              {adminText.signInLocal}
            </button>
          ) : null}
        </form>
      </main>
    </div>
  );
}

export type SignInPageProps = {
  // Called directly, not through Refine's useLogin: useLogin follows ?to= after
  // success, the guard bounces back here and the "check your email" state is lost.
  sendLink: (email: string) => Promise<{ success: boolean; error?: { message?: string } }>;
  signInWithProvider: (provider: OAuthProvider) => Promise<{ success: boolean; error?: { message?: string } }>;
};

export function SignInPage({ sendLink, signInWithProvider }: SignInPageProps) {
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  const [isPending, setIsPending] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const navigate = useNavigate();

  const onSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    setErrorMessage(null);
    setIsPending(true);
    sendLink(email)
      .then((result) => {
        if (result.success) setSent(true);
        else setErrorMessage(result.error?.message ?? adminText.signInErrorGeneric);
      })
      .catch((error: unknown) => {
        setErrorMessage(error instanceof Error ? error.message : adminText.signInErrorGeneric);
      })
      .finally(() => setIsPending(false));
  };

  // The browser leaves for the provider on success; only an error stays on this page.
  const onProvider = (provider: OAuthProvider) => {
    setErrorMessage(null);
    setIsPending(true);
    signInWithProvider(provider)
      .then((result) => {
        if (!result.success) setErrorMessage(result.error?.message ?? adminText.signInErrorGeneric);
      })
      .catch((error: unknown) => {
        setErrorMessage(error instanceof Error ? error.message : adminText.signInErrorGeneric);
      })
      .finally(() => setIsPending(false));
  };

  // Dev-only: the Vite plugin mints a session without mail; the owner check still runs in the guard.
  const onLocalSignIn = () => {
    setErrorMessage(null);
    setIsPending(true);
    fetch('/__local-owner-session', { method: 'POST' })
      .then(async (response) => {
        const body = (await response.json()) as {
          access_token?: string;
          refresh_token?: string;
          error?: string;
        };
        if (!response.ok || !body.access_token || !body.refresh_token || !supabaseClient) {
          throw new Error(body.error ?? adminText.signInLocalError);
        }
        const { error } = await supabaseClient.auth.setSession({
          access_token: body.access_token,
          refresh_token: body.refresh_token,
        });
        if (error) throw error;
        void navigate('/admin');
      })
      .catch((error: unknown) => {
        setErrorMessage(error instanceof Error ? error.message : adminText.signInLocalError);
      })
      .finally(() => setIsPending(false));
  };

  return (
    <SignInPageView
      email={email}
      sent={sent}
      errorMessage={errorMessage}
      isPending={isPending}
      onEmailChange={setEmail}
      onSubmit={onSubmit}
      onLocalSignIn={showLocalSignIn ? onLocalSignIn : undefined}
      onProvider={onProvider}
    />
  );
}