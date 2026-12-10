const ALLOWED_ORIGINS = new Set([
  'https://long18.github.io',
  'http://localhost:5173',
  'http://127.0.0.1:5174',
  'http://localhost:5174',
]);

/** Allow GitHub's created_at to land a few seconds before our request clock. */
export const PUBLISH_RUN_SKEW_MS = 15_000;

export type PublishDeps = {
  isOwner: (authHeader: string) => Promise<boolean>;
  dispatch: () => Promise<Response>;
  fetchRuns: () => Promise<Response>;
  fetchRun: (runId: number) => Promise<Response>;
  fetchJobs: (runId: number) => Promise<Response>;
  /** Latest runs of the Pages workflow, any event. */
  fetchRecentRuns: () => Promise<Response>;
  now: () => Date;
};

// Hosted requests arrive as /publish-workflow/...; /functions/v1 is stripped by the gateway.
export function publishRoute(pathname: string): 'status' | 'publish' {
  return /\/publish-workflow\/status\/?$/.test(pathname) ? 'status' : 'publish';
}

function corsHeaders(origin: string | null): Record<string, string> {
  const headers: Record<string, string> = {
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers':
      'authorization, x-client-info, apikey, content-type',
    'Content-Type': 'application/json',
  };
  if (origin && ALLOWED_ORIGINS.has(origin)) {
    headers['Access-Control-Allow-Origin'] = origin;
  }
  return headers;
}

function json(body: unknown, status: number, origin: string | null): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: corsHeaders(origin),
  });
}

type GitHubRun = {
  id: number;
  name: string;
  head_branch: string;
  head_sha: string;
  run_number: number;
  event: string;
  status: 'queued' | 'in_progress' | 'completed';
  conclusion: 'success' | 'failure' | 'neutral' | 'cancelled' | 'skipped' | 'timed_out' | 'action_required' | null;
  created_at: string;
  updated_at: string;
  html_url: string;
  jobs_url: string;
  run_started_at: string | null;
  display_title?: string;
};

type GitHubRunsResponse = {
  total_count: number;
  workflow_runs: GitHubRun[];
};

type GitHubJob = {
  id: number;
  run_id: number;
  name: string;
  status: 'queued' | 'in_progress' | 'completed';
  conclusion: 'success' | 'failure' | 'neutral' | 'cancelled' | 'skipped' | 'timed_out' | 'action_required' | null;
  started_at: string | null;
  completed_at: string | null;
  steps: GitHubStep[];
  html_url: string;
};

type GitHubStep = {
  name: string;
  status: 'queued' | 'in_progress' | 'completed';
  conclusion: 'success' | 'failure' | 'neutral' | 'cancelled' | 'skipped' | 'timed_out' | 'action_required' | null;
  number: number;
  started_at: string | null;
  completed_at: string | null;
};

type GitHubJobsResponse = {
  total_count: number;
  jobs: GitHubJob[];
};

export type PublishStatusResult = {
  run: GitHubRun | null;
  jobs: GitHubJob[];
  recent: GitHubRun[];
  polledAt: string;
};

const RECENT_RUNS = 5;

async function recentRuns(deps: PublishDeps): Promise<GitHubRun[]> {
  const res = await deps.fetchRecentRuns();
  if (!res.ok) return [];
  const data: GitHubRunsResponse = await res.json();
  return data.workflow_runs.slice(0, RECENT_RUNS);
}

/** Pick the publish run for this status poll: a known id, else the newest dispatch after `after`. */
export function pickPublishRun(
  runs: GitHubRun[],
  opts: { after?: string | null; runId?: number | null } = {},
): GitHubRun | null {
  if (opts.runId) {
    return runs.find((run) => run.id === opts.runId) ?? null;
  }
  const publishRuns = runs.filter((run) => run.event === 'repository_dispatch');
  if (!opts.after) return publishRuns[0] ?? null;
  const min = Date.parse(opts.after) - PUBLISH_RUN_SKEW_MS;
  if (Number.isNaN(min)) return publishRuns[0] ?? null;
  return publishRuns.find((run) => Date.parse(run.created_at) >= min) ?? null;
}

async function findPublishRun(
  deps: PublishDeps,
  opts: { after?: string | null; runId?: number | null },
): Promise<GitHubRun | null> {
  if (opts.runId) {
    const res = await deps.fetchRun(opts.runId);
    if (!res.ok) return null;
    return (await res.json()) as GitHubRun;
  }
  const runsRes = await deps.fetchRuns();
  if (!runsRes.ok) return null;
  const runsData: GitHubRunsResponse = await runsRes.json();
  return pickPublishRun(runsData.workflow_runs, opts);
}

export async function handlePublish(
  req: Request,
  deps: PublishDeps,
): Promise<Response> {
  const origin = req.headers.get('Origin');

  if (req.method === 'OPTIONS') {
    return new Response(null, { status: 204, headers: corsHeaders(origin) });
  }

  if (req.method !== 'POST') {
    return json({ error: 'method_not_allowed' }, 405, origin);
  }

  const authHeader = req.headers.get('Authorization');
  if (!authHeader) {
    return json({ error: 'unauthorized' }, 401, origin);
  }

  if (!(await deps.isOwner(authHeader))) {
    return json({ error: 'forbidden' }, 403, origin);
  }

  const dispatchRes = await deps.dispatch();
  if (!dispatchRes.ok) {
    return json({ error: 'dispatch_failed', status: dispatchRes.status }, 502, origin);
  }

  return json({ requestedAt: deps.now().toISOString() }, 202, origin);
}

export async function handlePublishStatus(
  req: Request,
  deps: PublishDeps,
): Promise<Response> {
  const origin = req.headers.get('Origin');

  if (req.method === 'OPTIONS') {
    return new Response(null, { status: 204, headers: corsHeaders(origin) });
  }

  if (req.method !== 'GET') {
    return json({ error: 'method_not_allowed' }, 405, origin);
  }

  const authHeader = req.headers.get('Authorization');
  if (!authHeader) {
    return json({ error: 'unauthorized' }, 401, origin);
  }

  try {
    const url = new URL(req.url);
    const after = url.searchParams.get('after');
    const runIdRaw = url.searchParams.get('run_id');
    const runId = runIdRaw ? Number(runIdRaw) : null;
    const [run, recent] = await Promise.all([
      findPublishRun(deps, {
        after,
        runId: runId && Number.isFinite(runId) ? runId : null,
      }),
      recentRuns(deps),
    ]);
    const polledAt = deps.now().toISOString();

    if (!run) {
      return json({ run: null, jobs: [], recent, polledAt }, 200, origin);
    }

    const jobsRes = await deps.fetchJobs(run.id);
    if (!jobsRes.ok) {
      return json({ run, jobs: [], recent, polledAt }, 200, origin);
    }

    const jobsData: GitHubJobsResponse = await jobsRes.json();

    return json({ run, jobs: jobsData.jobs, recent, polledAt }, 200, origin);
  } catch (error) {
    return json({ error: 'internal_error', message: String(error) }, 500, origin);
  }
}
