import type { GitHubJob, GitHubStep } from './use-publish-site';

type StatusBadgeProps = {
  text: string;
  variant: 'idle' | 'running' | 'success' | 'failure' | 'warning' | 'info';
};

export function StatusBadge({ text, variant }: StatusBadgeProps) {
  const base = 'inline-flex items-center px-2 py-0.5 text-xs font-medium rounded';
  const variants = {
    idle: 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300',
    running: 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300 animate-pulse',
    success: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300',
    failure: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300',
    warning: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300',
    info: 'bg-indigo-100 text-indigo-800 dark:bg-indigo-900/30 dark:text-indigo-300',
  };
  return <span className={`${base} ${variants[variant]}`}>{text}</span>;
}

type StepRowProps = {
  step: GitHubStep;
  getStatusText: (step: GitHubStep) => string;
  formatTime: (iso: string | null) => string;
  getDuration: (step: GitHubStep) => string;
};

export function StepRow({ step, getStatusText, formatTime, getDuration }: StepRowProps) {
  const statusText = getStatusText(step);
  const isRunning = step.status === 'in_progress';
  const isComplete = step.status === 'completed';

  let variant: 'idle' | 'running' | 'success' | 'failure' | 'warning' = 'idle';
  if (isRunning) variant = 'running';
  else if (isComplete) {
    if (step.conclusion === 'success') variant = 'success';
    else if (step.conclusion === 'failure') variant = 'failure';
    else variant = 'warning';
  }

  return (
    <tr className="border-t border-gray-100 dark:border-gray-800">
      <td className="px-3 py-2 text-sm font-mono text-gray-500 dark:text-gray-400 w-6">{step.number}</td>
      <td className="px-3 py-2 text-sm text-gray-900 dark:text-gray-100">{step.name}</td>
      <td className="px-3 py-2 text-sm">
        <StatusBadge text={statusText} variant={variant} />
      </td>
      <td className="px-3 py-2 text-sm font-mono text-gray-500 dark:text-gray-400 w-24">
        {formatTime(step.started_at)}
      </td>
      <td className="px-3 py-2 text-sm font-mono text-gray-500 dark:text-gray-400 w-20">
        {getDuration(step)}
      </td>
    </tr>
  );
}

type JobSectionProps = {
  job: GitHubJob;
  getJobStatusText: (job: GitHubJob) => string;
  getStepStatusText: (step: GitHubStep) => string;
  formatTime: (iso: string | null) => string;
  getStepDuration: (step: GitHubStep) => string;
};

export function JobSection({ job, getJobStatusText, getStepStatusText, formatTime, getStepDuration }: JobSectionProps) {
  const statusText = getJobStatusText(job);
  const isRunning = job.status === 'in_progress';
  const isComplete = job.status === 'completed';

  let variant: 'idle' | 'running' | 'success' | 'failure' | 'warning' = 'idle';
  if (isRunning) variant = 'running';
  else if (isComplete) {
    if (job.conclusion === 'success') variant = 'success';
    else if (job.conclusion === 'failure') variant = 'failure';
    else variant = 'warning';
  }

  const initiallyOpen = isRunning || (isComplete && job.conclusion === 'failure');

  return (
    <details className="group" open={initiallyOpen}>
      <summary className="flex items-center gap-3 px-3 py-2 bg-gray-50 dark:bg-gray-800/50 cursor-pointer list-none">
        <span className="font-mono text-sm text-gray-500 dark:text-gray-400">▸</span>
        <span className="font-medium text-gray-900 dark:text-gray-100 flex-1">{job.name}</span>
        <StatusBadge text={statusText} variant={variant} />
        <a
          href={job.html_url}
          target="_blank"
          rel="noopener noreferrer"
          className="text-xs text-gray-500 hover:text-gray-700 dark:hover:text-gray-300"
          title="Open in GitHub"
        >
          ↗
        </a>
      </summary>
      <div className="overflow-hidden transition-all duration-200">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="bg-gray-50 dark:bg-gray-800/30">
              <th className="px-3 py-1.5 text-xs font-semibold text-gray-500 dark:text-gray-400 w-6">#</th>
              <th className="px-3 py-1.5 text-xs font-semibold text-gray-500 dark:text-gray-400">Step</th>
              <th className="px-3 py-1.5 text-xs font-semibold text-gray-500 dark:text-gray-400 w-28">Status</th>
              <th className="px-3 py-1.5 text-xs font-semibold text-gray-500 dark:text-gray-400 w-24">Started</th>
              <th className="px-3 py-1.5 text-xs font-semibold text-gray-500 dark:text-gray-400 w-20">Duration</th>
            </tr>
          </thead>
          <tbody>
            {job.steps.map((step) => (
              <StepRow
                key={step.number}
                step={step}
                getStatusText={getStepStatusText}
                formatTime={formatTime}
                getDuration={getStepDuration}
              />
            ))}
          </tbody>
        </table>
      </div>
    </details>
  );
}