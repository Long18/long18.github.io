import { createClient } from 'npm:@supabase/supabase-js@2';

import { handlePublish, type PublishDeps } from './handler.ts';

const supabaseUrl = Deno.env.get('SUPABASE_URL') ?? '';
const supabaseAnonKey = Deno.env.get('SUPABASE_ANON_KEY') ?? '';

function buildDeps(authHeader: string): PublishDeps {
  const client = createClient(supabaseUrl, supabaseAnonKey, {
    global: { headers: { Authorization: authHeader } },
  });

  return {
    isOwner: async () => {
      const { data, error } = await client.rpc('is_owner');
      if (error) return false;
      return Boolean(data);
    },
    dispatch: () => {
      const apiBase =
        Deno.env.get('GITHUB_API_URL') ?? 'https://api.github.com';
      const repository =
        Deno.env.get('GITHUB_REPOSITORY') ?? 'Long18/long18.github.io';
      const token = Deno.env.get('GITHUB_DISPATCH_TOKEN');
      if (!token) {
        return Promise.resolve(new Response('misconfigured', { status: 500 }));
      }
      return fetch(`${apiBase}/repos/${repository}/dispatches`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: 'application/vnd.github+json',
          'Content-Type': 'application/json',
          'User-Agent': 'long18-portfolio-publish',
        },
        body: JSON.stringify({ event_type: 'publish' }),
      });
    },
    now: () => new Date(),
  };
}

Deno.serve(async (req) => {
  const authHeader = req.headers.get('Authorization');
  if (!authHeader) {
    return handlePublish(req, {
      isOwner: async () => false,
      dispatch: async () => new Response(null, { status: 204 }),
      now: () => new Date(),
    });
  }
  return handlePublish(req, buildDeps(authHeader));
});