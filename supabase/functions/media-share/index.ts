import { createClient } from 'npm:@supabase/supabase-js@2';

import { handleShare, type ShareAnswer } from './handler.ts';

const supabaseUrl = Deno.env.get('SUPABASE_URL') ?? '';
const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '';
// The same salt as visit tracking: an IP is never stored, only this hash, and only for failed opens.
const ipHashSalt = Deno.env.get('TRACKING_IP_HASH_SALT') ?? 'local-dev-salt';
const service = createClient(supabaseUrl, serviceKey, { auth: { persistSession: false } });

Deno.serve((req) =>
  handleShare(req, {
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
      const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(`${ipHashSalt}:share:${ip}`));
      return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, '0')).join('');
    },
  }),
);
