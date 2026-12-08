import type { AuthProvider } from '@refinedev/core';
import type { SupabaseClient } from '@supabase/supabase-js';

import { identityFromMetadata } from '../visitor/visitor-identity';

export const NOT_OWNER_REASON = 'not-owner';

type AuthClient = Pick<SupabaseClient, 'auth' | 'rpc'>;

function authStatus(
  status: number | undefined,
): boolean {
  return status === 401 || status === 403;
}

export function createAdminAuthProvider(
  client: AuthClient,
  getOrigin: () => string = () =>
    typeof globalThis.location !== 'undefined'
      ? globalThis.location.origin
      : 'http://localhost',
): AuthProvider {
  return {
    login: async ({ email }) => {
      const { error } = await client.auth.signInWithOtp({
        email,
        options: { emailRedirectTo: `${getOrigin()}/admin` },
      });
      if (error) {
        return { success: false, error };
      }
      return { success: true };
    },

    logout: async () => {
      await client.auth.signOut();
      return { success: true, redirectTo: '/admin/sign-in' };
    },

    check: async () => {
      const { data: sessionData } = await client.auth.getSession();
      if (!sessionData.session) {
        return { authenticated: false, redirectTo: '/admin/sign-in' };
      }

      const { data: isOwner, error } = await client.rpc('is_owner');
      if (error || !isOwner) {
        return {
          authenticated: false,
          redirectTo: '/admin/not-owner',
          error: new Error(NOT_OWNER_REASON),
        };
      }

      return { authenticated: true };
    },

    getIdentity: async () => {
      const { data } = await client.auth.getUser();
      const user = data.user;
      const email = user?.email;
      if (!email || !user) return null;
      const { name, avatarUrl } = identityFromMetadata(user.user_metadata);
      return { id: user.id, email, name: name ?? email, avatar: avatarUrl };
    },

    onError: async (error) => {
      const status =
        error?.statusCode ?? error?.status ?? error?.code;
      if (authStatus(typeof status === 'number' ? status : Number(status))) {
        return { logout: true };
      }
      return {};
    },
  };
}