import { createClient } from 'npm:@supabase/supabase-js@2';

import { handlePublishStatus, type PublishStatusDeps } from './handler.ts';

const supabaseUrl = Deno.env.get('SUPABASE_URL') ?? '';
const supabaseAnonKey = Deno.env.get('SUPABASE_ANON_KEY') ?? '';
const githubApiBase = Deno.env.get('GITHUB_API_URL') ?? 'https://api.github.com';
const repository = Deno.env.get('GITHUB_REPOSITORY') ?? 'Long18/long18.github.io';
const githubToken = Deno.env.get('GITHUB_DISPATCH_TOKEN');

function buildDeps(authHeader: string): PublishStatusDeps {
  const client = createClient(supabaseUrl, supabaseAnonKey, {
    global: { headers: { Authorization: authHeader } },
  });

  const githubHeaders = {
    Authorization: `Bearer ${githubToken}`,
    Accept: 'application/vnd.github+json',
    'User-Agent': 'long18-portfolio-publish-status',
  };

  async function assertOwner(): Promise<boolean> {
    const { data, error } = await client.rpc('is_owner');
    if (error) return false;
    return Boolean(data);
  }

  return {
    fetchRuns: async () => {
      if (!(await assertOwner())) {
        return new Response('forbidden', { status: 403 });
      }
      if (!githubToken) {
        return new Response('misconfigured', { status: 500 });
      }
      return fetch(
        `${githubApiBase}/repos/${repository}/actions/runs?event=repository_dispatch&per_page=5`,
        { headers: githubHeaders },
      );
    },
    fetchJobs: async (runId: number) => {
      if (!(await assertOwner())) {
        return new Response('forbidden', { status: 403 });
      }
      if (!githubToken) {
        return new Response('misconfigured', { status: 500 });
      }
      return fetch(
        `${githubApiBase}/repos/${repository}/actions/runs/${runId}/jobs?per_page=100`,
        { headers: githubHeaders },
      );
    },
    now: () => new Date(),
  };
}

Deno.serve(async (req) => {
  const authHeader = req.headers.get('Authorization');
  if (!authHeader) {
    return handlePublishStatus(req, {
      fetchRuns: async () => new Response('unauthorized', { status: 401 }),
      fetchJobs: async () => new Response('unauthorized', { status: 401 }),
      now: () => new Date(),
    });
  }
  return handlePublishStatus(req, buildDeps(authHeader));
});