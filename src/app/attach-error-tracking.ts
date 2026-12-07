import { trackEvent } from '../analytics/track';

const MAX_REPORTS = 10;
const MAX_LENGTH = 200;
const URL_PATTERN = /\b[a-z][a-z0-9+.-]*:\/\/[^\s'"()<>]+/gi;

/** Replaces every URL with its path (no host, query or hash) and truncates. */
function scrub(text: string): string {
  return text
    .replace(URL_PATTERN, (url) => {
      try {
        return new URL(url).pathname;
      } catch {
        return '[url]';
      }
    })
    .slice(0, MAX_LENGTH);
}

function messageOf(reason: unknown): string {
  return reason instanceof Error ? reason.message : String(reason ?? '');
}

/**
 * Uncaught errors as `error_boundary_caught`, unhandled rejections (mostly failed requests) as `api_error`:
 * message and source path only, never a stack.
 * Each message is sent once and at most ten per page load, so an error inside the frame loop cannot flood the queue.
 */
export function attachErrorTracking(target: Window): () => void {
  const seen = new Set<string>();
  const report = (
    name: 'error_boundary_caught' | 'api_error',
    message: string,
    extra?: Record<string, string | number>,
  ) => {
    const errorMessage = scrub(message);
    const key = `${name}:${errorMessage}`;
    if (seen.has(key) || seen.size >= MAX_REPORTS) return;
    seen.add(key);
    trackEvent({ event_name: name, event_category: 'error', properties: { error_message: errorMessage, ...extra } });
  };
  const onError = (event: ErrorEvent) =>
    report(
      'error_boundary_caught',
      event.message,
      event.filename ? { source: scrub(event.filename), line: event.lineno } : undefined,
    );
  const onRejection = (event: PromiseRejectionEvent) => report('api_error', messageOf(event.reason));
  target.addEventListener('error', onError);
  target.addEventListener('unhandledrejection', onRejection);
  return () => {
    target.removeEventListener('error', onError);
    target.removeEventListener('unhandledrejection', onRejection);
  };
}
