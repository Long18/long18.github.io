function enabledFlag(raw: unknown): boolean {
  return raw === true || raw === 'true' || raw === '1';
}

export type VisitorOAuthProvider = 'google' | 'github';

export function visitorOAuthProviders(): readonly VisitorOAuthProvider[] {
  const env = import.meta.env;
  const providers: VisitorOAuthProvider[] = [];
  if (enabledFlag(env.VITE_VISITOR_AUTH_GOOGLE)) {
    providers.push('google');
  }
  if (enabledFlag(env.VITE_VISITOR_AUTH_GITHUB)) {
    providers.push('github');
  }
  return providers;
}