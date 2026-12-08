import type { OAuthProvider } from './visitor-auth-api';

const on = (raw: unknown) => raw === true || raw === 'true' || raw === '1';

/** Google and GitHub buttons appear once the owner has set up the provider in Supabase Auth and set its flag. */
export function visitorOAuthProviders(): OAuthProvider[] {
  const env = import.meta.env;
  return [
    ...(on(env.VITE_VISITOR_AUTH_GOOGLE) ? (['google'] as const) : []),
    ...(on(env.VITE_VISITOR_AUTH_GITHUB) ? (['github'] as const) : []),
  ];
}
