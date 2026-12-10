import { createClient } from 'npm:@supabase/supabase-js@2';

import {
  handlePurge,
  handleShare,
  mediaRoute,
  type PurgePlan,
  type ShareAnswer,
} from './handler.ts';

const supabaseUrl = Deno.env.get('SUPABASE_URL') ?? '';
const anonKey = Deno.env.get('SUPABASE_ANON_KEY') ?? '';
const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '';
const ipHashSalt = Deno.env.get('TRACKING_IP_HASH_SALT') ?? 'local-dev-salt';
const service = createClient(supabaseUrl, serviceKey, { auth: { persistSession: false } });

function notFound(): Response {
  return new Response(JSON.stringify({ error: 'not_found' }), {
    status: 404,
    headers: { 'Content-Type': 'application/json' },
  });
}

Deno.serve((req) => {
  const route = mediaRoute(new URL(req.url).pathname);
  if (route === 'purge') {
    return handlePurge(req, {
      cronSecret: Deno.env.get('MEDIA_PURGE_SECRET'),
      isOwner: async (authHeader) => {
        const client = createClient(supabaseUrl, anonKey, {
          global: { headers: { Authorization: authHeader } },
        });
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
    });
  }
  if (route === 'share') {
    return handleShare(req, {
      open: async (token, password, ipHash) => {
        const { data, error } = await service.rpc('media_share_open', {
          p_token: token,
          p_password: password,
          p_ip_hash: ipHash,
        });
        if (error) throw new Error(error.message);
        return data as ShareAnswer;
      },
      hashIp: async (ip) => {
        const digest = await crypto.subtle.digest(
          'SHA-256',
          new TextEncoder().encode(`${ipHashSalt}:share:${ip}`),
        );
        return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, '0')).join('');
      },
    });
  }
  return notFound();
});
