import { createClient } from 'npm:@supabase/supabase-js@2';

import { handlePublish, handlePublishStatus, publishRoute, type PublishDeps } from './handler.ts';

const supabaseUrl = Deno.env.get('SUPABASE_URL') ?? '';
const supabaseAnonKey = Deno.env.get('SUPABASE_ANON_KEY') ?? '';
const githubApiBase = Deno.env.get('GITHUB_API_URL') ?? 'https://api.github.com';
const repository = Deno.env.get('GITHUB_REPOSITORY') ?? 'Long18/long18.github.io';
const githubToken = Deno.env.get('GITHUB_DISPATCH_TOKEN');

function buildDeps(authHeader: string): PublishDeps {
  const client = createClient(supabaseUrl, supabaseAnonKey, {
    global: { headers: { Authorization: authHeader } },
  });

  const githubHeaders = {
    Authorization: `Bearer ${githubToken}`,
    Accept: 'application/vnd.github+json',
    'User-Agent': 'long18-portfolio-publish-workflow',
  };

  async function assertOwner(): Promise<boolean> {
    const { data, error } = await client.rpc('is_owner');
    if (error) return false;
    return Boolean(data);
  }

  return {
    isOwner: assertOwner,
    dispatch: () => {
      if (!githubToken) {
        return Promise.resolve(new Response('misconfigured', { status: 500 }));
      }
      return fetch(`${githubApiBase}/repos/${repository}/dispatches`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${githubToken}`,
          Accept: 'application/vnd.github+json',
          'Content-Type': 'application/json',
          'User-Agent': 'long18-portfolio-publish-workflow',
        },
        body: JSON.stringify({ event_type: 'publish' }),
      });
    },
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
    fetchRun: async (runId: number) => {
      if (!(await assertOwner())) {
        return new Response('forbidden', { status: 403 });
      }
      if (!githubToken) {
        return new Response('misconfigured', { status: 500 });
      }
      return fetch(`${githubApiBase}/repos/${repository}/actions/runs/${runId}`, {
        headers: githubHeaders,
      });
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
    fetchRecentRuns: async () => {
      if (!(await assertOwner())) {
        return new Response('forbidden', { status: 403 });
      }
      if (!githubToken) {
        return new Response('misconfigured', { status: 500 });
      }
      return fetch(
        `${githubApiBase}/repos/${repository}/actions/workflows/pages.yml/runs?per_page=5`,
        { headers: githubHeaders },
      );
    },
    now: () => new Date(),
  };
}

Deno.serve(async (req) => {
  const isStatus = req.method === 'GET' && publishRoute(new URL(req.url).pathname) === 'status';
  const authHeader = req.headers.get('Authorization');

  if (!authHeader) {
    const emptyDeps: PublishDeps = {
      isOwner: async () => false,
      dispatch: async () => new Response(null, { status: 204 }),
      fetchRuns: async () => new Response('unauthorized', { status: 401 }),
      fetchRun: async () => new Response('unauthorized', { status: 401 }),
      fetchJobs: async () => new Response('unauthorized', { status: 401 }),
      fetchRecentRuns: async () => new Response('unauthorized', { status: 401 }),
      now: () => new Date(),
    };

    if (isStatus) {
      return handlePublishStatus(req, emptyDeps);
    }
    return handlePublish(req, emptyDeps);
  }

  const deps = buildDeps(authHeader);

  if (isStatus) {
    return handlePublishStatus(req, deps);
  }

  return handlePublish(req, deps);
});