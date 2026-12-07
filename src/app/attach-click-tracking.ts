import { trackEvent } from '../analytics/track';
import { isAllowedTrackingEventName, type AllowedTrackingEvent } from '../analytics/journey-tracking/allowed-events';

function resolve(anchor: HTMLAnchorElement): URL | null {
  try {
    return new URL(anchor.getAttribute('href') ?? '', window.location.href);
  } catch {
    return null;
  }
}

function snake(key: string): string {
  return key.replace(/[A-Z]/g, (char, index: number) => (index ? '_' : '') + char.toLowerCase());
}

function eventName(el: HTMLElement, anchor: HTMLAnchorElement | null): AllowedTrackingEvent {
  const named = el.dataset.trackEvent;
  if (named && isAllowedTrackingEventName(named)) return named;
  return anchor ? 'nav_click' : 'cta_click';
}

/**
 * Delegated clicks on `[data-track-id]`. The event is `data-track-event` when the database accepts it,
 * otherwise `nav_click` for a link and `cta_click` for anything else. Every other `data-track-*` field
 * becomes a snake_case property; an off-site link adds its host only (never the full URL or a mail address).
 */
export function attachClickTracking(root: Document): () => void {
  const onClick = (event: Event) => {
    const target = event.target;
    if (!(target instanceof Element)) return;
    const el = target.closest<HTMLElement>('[data-track-id]');
    if (!el) return;
    const link = target.closest<HTMLAnchorElement>('a[href]');
    const anchor = link && el.contains(link) ? link : null;
    const url = anchor ? resolve(anchor) : null;
    const external = url !== null && url.origin !== window.location.origin;

    const properties: Record<string, string> = { target_key: el.dataset.trackId ?? '' };
    for (const [key, value] of Object.entries(el.dataset)) {
      if (key.startsWith('track') && key !== 'trackId' && key !== 'trackEvent' && value) properties[snake(key.slice(5))] = value;
    }
    if (url && external) properties.link_host = url.host || url.protocol.replace(':', '');

    trackEvent({ event_name: eventName(el, anchor), event_category: 'interaction', properties });
  };
  root.addEventListener('click', onClick, true);
  return () => root.removeEventListener('click', onClick, true);
}
