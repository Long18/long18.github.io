// Routes for the media Edge Function (D83): purge and share share one worker, two paths.

export type MediaRoute = 'purge' | 'share';

// Hosted requests arrive as /media/...; /functions/v1 is stripped by the gateway.
export function mediaRoute(pathname: string): MediaRoute | null {
  if (/\/media\/purge\/?$/.test(pathname)) return 'purge';
  if (/\/media\/share\/?$/.test(pathname)) return 'share';
  return null;
}

export { handlePurge, type PurgeDeps, type PurgePlan } from './purge.ts';
export { handleShare, type ShareAnswer, type ShareDeps } from './share.ts';
