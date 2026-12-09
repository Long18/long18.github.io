import { createClient } from 'npm:@supabase/supabase-js@2';

import { handlePurge, type PurgePlan } from './handler.ts';

const supabaseUrl = Deno.env.get('SUPABASE_URL') ?? '';
const anonKey = Deno.env.get('SUPABASE_ANON_KEY') ?? '';
const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '';
const service = createClient(supabaseUrl, serviceKey, { auth: { persistSession: false } });

Deno.serve((req) =>
  handlePurge(req, {
    cronSecret: Deno.env.get('MEDIA_PURGE_SECRET'),
    isOwner: async (authHeader) => {
      const client = createClient(supabaseUrl, anonKey, { global: { headers: { Authorization: authHeader } } });
      const { data, error } = await client.rpc('is_owner');
      return !error && Boolean(data);
    },
    due: async () => {
      const { data, error } = await service.rpc('media_purge_due');
      if (error) throw new Error(error.message);
      return data as PurgePlan;
    },
    removeObjects: async (keys) => {
      const { error } = await service.storage.from('media').remove(keys);
      return error ? error.message : null;
    },
    done: async (plan) => {
      const { error } = await service.rpc('media_purge_done', {
        p_asset_ids: plan.asset_ids,
        p_folder_ids: plan.folder_ids,
        p_version_keys: plan.version_keys,
      });
      return error ? error.message : null;
    },
  }),
);
