import { trackEvent } from './track';
import type { TrackEventInput } from './track-queue';

function payloadFromDataset(dataset: DOMStringMap): TrackEventInput {
  const eventName = dataset.trackEvent ?? 'cta_click';
  const properties: Record<string, unknown> = {};
  if (dataset.trackId) properties.target_key = dataset.trackId;
  if (dataset.trackFlow) properties.flow_name = dataset.trackFlow;
  if (dataset.trackStep) properties.step_name = dataset.trackStep;
  if (dataset.trackProject) properties.project_slug = dataset.trackProject;
  if (dataset.trackLink) properties.link_kind = dataset.trackLink;
  if (dataset.trackValue) properties.value = dataset.trackValue;
  return { event_name: eventName, properties };
}

export function attachTrackClicks(root: Document | HTMLElement = document): () => void {
  const handler = (event: Event): void => {
    const target = event.target;
    if (!(target instanceof Element)) return;
    const el = target.closest('[data-track-id]');
    if (!el || !(el instanceof HTMLElement)) return;
    trackEvent(payloadFromDataset(el.dataset));
  };
  root.addEventListener('click', handler, true);
  return () => root.removeEventListener('click', handler, true);
}