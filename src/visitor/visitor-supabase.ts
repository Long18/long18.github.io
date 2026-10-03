import type { SupabaseClient } from '@supabase/supabase-js';

export function resolveVisitorSupabaseUrl(): string | undefined {
  const url = import.meta.env.VITE_SUPABASE_URL;
  return typeof url === 'string' && url.length > 0 ? url : undefined;
}

export function resolveVisitorSupabaseAnonKey(): string | undefined {
  const key = import.meta.env.VITE_SUPABASE_ANON_KEY;
  return typeof key === 'string' && key.length > 0 ? key : undefined;
}

export type VisitorDbClient = Pick<SupabaseClient, 'auth' | 'from' | 'rpc'>;

export async function createLazyVisitorDbClient(): Promise<VisitorDbClient | null> {
  const url = resolveVisitorSupabaseUrl();
  const anonKey = resolveVisitorSupabaseAnonKey();
  if (!url || !anonKey) {
    return null;
  }
  const { createClient } = await import('@supabase/supabase-js');
  return createClient(url, anonKey);
}