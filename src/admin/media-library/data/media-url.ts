import type { SupabaseClient } from '@supabase/supabase-js';

/** Public URL of an object in the `media` bucket (the bucket is public). */
export function mediaPublicUrl(client: SupabaseClient, key: string): string {
  return client.storage.from('media').getPublicUrl(key).data.publicUrl;
}
