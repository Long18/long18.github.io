import { siGithub } from 'simple-icons';

import type { ReactNode } from 'react';

import type { OAuthProvider } from '../../visitor/visitor-auth-api';
import '../../styles/provider-button.css';

// Google's standard four-colour "G", as its Sign in with Google buttons draw it; the colours are `--color-google-*`.
const GOOGLE_G = [
  ['red', 'M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z'],
  ['blue', 'M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z'],
  ['yellow', 'M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z'],
  ['green', 'M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z'],
] as const;

function Logo({ provider }: { provider: OAuthProvider }) {
  if (provider === 'google')
    return (
      <svg className="provider-button__logo" viewBox="0 0 48 48" aria-hidden="true" focusable="false">
        {GOOGLE_G.map(([colour, d]) => (
          <path key={colour} className={`provider-button__g-${colour}`} d={d} />
        ))}
      </svg>
    );
  return (
    <svg className="provider-button__logo" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path fill="currentColor" d={siGithub.path} />
    </svg>
  );
}

/**
 * A provider's sign-in button drawn to its brand rules: Google's light theme (white, #747775 border, #1F1F1F text,
 * 12 / 10 / 12 px padding) and GitHub's mark in one colour, the same size so neither outweighs the other. The
 * public sign-in form and the admin sign-in page both draw it (D68).
 */
export function ProviderButton({
  provider,
  label,
  onClick,
  disabled = false,
  badge,
}: {
  provider: OAuthProvider;
  label: string;
  onClick: () => void;
  disabled?: boolean;
  /** A note after the label, such as the admin's "Coming soon". */
  badge?: ReactNode;
}) {
  return (
    <button className="provider-button" type="button" data-provider={provider} disabled={disabled} onClick={onClick}>
      <Logo provider={provider} />
      <span>{label}</span>
      {badge}
    </button>
  );
}
