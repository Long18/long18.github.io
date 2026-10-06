import { useState } from 'react';

import { adminText } from './admin-text';
import './admin-signin.css';

type SignInPageViewProps = {
  email: string;
  sent: boolean;
  errorMessage: string | null;
  isPending: boolean;
  onEmailChange: (value: string) => void;
  onSubmit: (event: React.FormEvent) => void;
};

export function SignInPageView({
  email,
  sent,
  errorMessage,
  isPending,
  onEmailChange,
  onSubmit,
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
        <form className="signin__form" onSubmit={onSubmit}>
          <h1>{adminText.signInTitle}</h1>
          <p>{adminText.signInIntro}</p>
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
          <button className="btn-primary" type="submit" disabled={isPending}>
            {adminText.signInSubmit}
          </button>
        </form>
      </main>
    </div>
  );
}

export type SignInPageProps = {
  // Called directly, not through Refine's useLogin: useLogin follows ?to= after
  // success, the guard bounces back here and the "check your email" state is lost.
  sendLink: (email: string) => Promise<{ success: boolean; error?: { message?: string } }>;
};

export function SignInPage({ sendLink }: SignInPageProps) {
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  const [isPending, setIsPending] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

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

  return (
    <SignInPageView
      email={email}
      sent={sent}
      errorMessage={errorMessage}
      isPending={isPending}
      onEmailChange={setEmail}
      onSubmit={onSubmit}
    />
  );
}