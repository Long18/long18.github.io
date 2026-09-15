import { useState } from 'react';

import { adminText } from './admin-text';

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
      <div className="mx-auto flex min-h-[60vh] max-w-md flex-col justify-center px-4">
        <h1 className="text-2xl font-semibold text-white">
          {adminText.signInCheckEmailTitle}
        </h1>
        <p className="mt-3 text-sm text-zinc-400">{adminText.signInCheckEmailBody}</p>
      </div>
    );
  }

  return (
    <div className="mx-auto flex min-h-[60vh] max-w-md flex-col justify-center px-4">
      <h1 className="text-2xl font-semibold text-white">{adminText.signInTitle}</h1>
      <p className="mt-3 text-sm text-zinc-400">{adminText.signInIntro}</p>
      <form className="mt-8 space-y-4" onSubmit={onSubmit}>
        <div>
          <label htmlFor="admin-email" className="block text-sm text-zinc-300">
            {adminText.signInEmailLabel}
          </label>
          <input
            id="admin-email"
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(event) => onEmailChange(event.target.value)}
            className="mt-1 w-full rounded border border-zinc-700 bg-zinc-900 px-3 py-2 text-sm text-white"
            placeholder={adminText.signInEmailPlaceholder}
          />
          {errorMessage ? (
            <p className="mt-2 text-sm text-red-400" role="alert">
              {errorMessage}
            </p>
          ) : null}
        </div>
        <button
          type="submit"
          disabled={isPending}
          className="w-full rounded bg-amber-500 px-4 py-2 text-sm font-medium text-zinc-950 hover:bg-amber-400 disabled:opacity-60"
        >
          {adminText.signInSubmit}
        </button>
      </form>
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